import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Tiny .env loader; variables already present in the environment always win.
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch {}

const PORT = Number(process.env.PORT || 3000);
const API_BASE = (process.env.ORVANE_API_BASE_URL || 'http://127.0.0.1:11434/v1').replace(/\/$/, '');
const IS_LOCAL_BASE = /^https?:\/\/(127\.0\.0\.1|localhost|\[::1\])(:|\/|$)/i.test(API_BASE);
// A key is required for remote providers. A local Ollama server does not need a real one.
const API_KEY = process.env.ORVANE_API_KEY || (IS_LOCAL_BASE ? 'ollama' : '');
const MODEL = process.env.ORVANE_MODEL || 'qwen2.5:3b';
// Only trust X-Forwarded-For when the server really sits behind your own reverse proxy.
const TRUST_PROXY = process.env.TRUST_PROXY === '1';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml'
};
const allowed = new Set([
  'index.html', 'knowledge.html', 'mastery.html', 'orvane-ai.html',
  'style.css', 'workspace.css', 'shared.css', 'theme.css',
  'app.js', 'workspace.js', 'transitions.js', 'theme.js', 'interactions.js', 'README.txt'
]);

// ---------- helpers ----------
const buckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, b] of buckets) if (now - b.start > 60000) buckets.delete(ip);
}, 60000).unref();

function json(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(JSON.stringify(obj));
}

function readBody(req, max = 60000) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', chunk => {
      data += chunk;
      if (data.length > max) { reject(Object.assign(new Error('Request body too large.'), { status: 413 })); req.destroy(); }
    });
    req.on('end', () => {
      try { resolve(JSON.parse(data || '{}')); }
      catch { reject(Object.assign(new Error('Invalid JSON body.'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function clientIp(req) {
  const forwarded = TRUST_PROXY ? String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() : '';
  return forwarded || req.socket.remoteAddress || 'local';
}

function limited(req) {
  const ip = clientIp(req);
  const now = Date.now();
  const old = buckets.get(ip);
  if (!old || now - old.start > 60000) { buckets.set(ip, { start: now, count: 1 }); return false; }
  old.count++;
  return old.count > 20;
}

function providerError(r, data) {
  const detail = data?.error?.message || `AI provider returned HTTP ${r.status}`;
  return Object.assign(new Error(detail), { status: r.status === 429 ? 429 : 502 });
}

function notConfigured() {
  return Object.assign(new Error('AI backend is not configured. Set ORVANE_API_KEY in .env.'), { status: 503 });
}

function wrapAbort(e) {
  if (e?.name === 'AbortError') return Object.assign(new Error('The AI model took too long to respond.'), { status: 504 });
  return e;
}

// ---------- AI calls ----------
async function ask(messages, temperature = 0.5) {
  if (!API_KEY) throw notConfigured();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60000);
  try {
    const r = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST', signal: controller.signal,
      headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, messages, temperature })
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw providerError(r, data);
    const text = data?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) throw Object.assign(new Error('The AI provider returned no text.'), { status: 502 });
    return text.trim();
  } catch (e) { throw wrapAbort(e); }
  finally { clearTimeout(timer); }
}

// Streams the answer to the browser as Server-Sent Events: {"delta":"..."} ... [DONE]
async function askStream(messages, temperature, req, res) {
  if (!API_KEY) throw notConfigured();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 180000);
  // Closing the connection (Stop button, closed tab) cancels the upstream request too.
  res.on('close', () => controller.abort());
  let started = false;
  const send = obj => { if (!res.writableEnded && !res.destroyed) res.write(`data: ${JSON.stringify(obj)}\n\n`); };
  try {
    const r = await fetch(`${API_BASE}/chat/completions`, {
      method: 'POST', signal: controller.signal,
      headers: { Authorization: `Bearer ${API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: MODEL, messages, temperature, stream: true })
    });
    if (!r.ok) throw providerError(r, await r.json().catch(() => ({})));
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store, no-transform',
      Connection: 'keep-alive', 'X-Accel-Buffering': 'no', 'X-Content-Type-Options': 'nosniff'
    });
    started = true;
    const decoder = new TextDecoder();
    let buffer = '';
    let produced = false;
    for await (const chunk of r.body) {
      buffer += decoder.decode(chunk, { stream: true });
      let nl;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === '[DONE]') continue;
        try {
          const delta = JSON.parse(payload)?.choices?.[0]?.delta?.content;
          if (delta) { produced = true; send({ delta }); }
        } catch {}
      }
    }
    if (!produced) send({ error: 'The AI provider returned no text.' });
    send('[DONE]');
    res.end();
  } catch (e) {
    const err = wrapAbort(e);
    if (!started) throw err;
    if (e?.name !== 'AbortError' || !res.destroyed) send({ error: err.message || 'Stream interrupted.' });
    if (!res.writableEnded) res.end();
  } finally { clearTimeout(timer); }
}

// Cached reachability check so the UI can show whether the model server is actually up.
let reach = { at: 0, ok: false };
async function reachable() {
  if (Date.now() - reach.at < 10000) return reach.ok;
  let ok = false;
  try {
    const r = await fetch(`${API_BASE}/models`, { signal: AbortSignal.timeout(2000), headers: API_KEY ? { Authorization: `Bearer ${API_KEY}` } : {} });
    ok = r.ok;
  } catch {}
  reach = { at: Date.now(), ok };
  return ok;
}

// ---------- server ----------
const SYSTEM = {
  en: 'You are Orvane Core, a helpful AI assistant. Reply in the user\'s language, be clear and honest about uncertainty, and never claim to have performed actions you did not perform. Use Markdown (short lists, code blocks) when it helps readability.',
  ar: 'أنت Orvane Core، مساعد ذكاء اصطناعي مفيد. أجب بلغة المستخدم، وكن واضحًا بشأن عدم اليقين، ولا تدّعِ تنفيذ أفعال لم تنفذها. استخدم Markdown (قوائم قصيرة وكتل أكواد) عندما يفيد ذلك الوضوح.'
};
const IMPROVE = {
  en: 'Improve the supplied prompt without executing it. Preserve the user\'s intent, add useful context, constraints, output format, and quality checks. Return only the improved prompt.',
  ar: 'حسّن الـ Prompt المرفق دون تنفيذ المطلوب داخله. حافظ على هدف المستخدم وأضف السياق والقيود وشكل المخرجات ومعايير الجودة. أعد الـ Prompt المحسّن فقط.'
};

function errorBody(e) {
  const status = e.status || 500;
  const exposed = [400, 413, 429, 502, 503, 504].includes(status);
  return [status, { error: exposed ? e.message : 'Request failed. Check server configuration and logs.' }];
}

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'GET' && url.pathname === '/api/health') {
    const configured = Boolean(API_KEY);
    return json(res, 200, { ok: true, configured, reachable: configured ? await reachable() : false, model: MODEL });
  }

  if (req.method === 'POST' && (url.pathname === '/api/chat' || url.pathname === '/api/improve-prompt')) {
    if (limited(req)) return json(res, 429, { error: 'Rate limit reached. Please wait a minute and try again.' });
    try {
      const body = await readBody(req);
      const lang = body.language === 'en' ? 'en' : 'ar';

      if (url.pathname === '/api/chat') {
        const message = typeof body.message === 'string' ? body.message.trim() : '';
        if (!message) return json(res, 400, { error: 'Message is required.' });
        if (message.length > 6000) return json(res, 413, { error: 'Message is too long (max 6000 characters).' });
        const history = Array.isArray(body.history)
          ? body.history.slice(-12)
              .filter(x => x && ['user', 'assistant'].includes(x.role) && typeof x.content === 'string' && x.content.trim())
              .map(x => ({ role: x.role, content: x.content.slice(0, 6000) }))
          : [];
        if (!history.length || history[history.length - 1].role !== 'user' || history[history.length - 1].content !== message) {
          history.push({ role: 'user', content: message });
        }
        const messages = [{ role: 'system', content: SYSTEM[lang] }, ...history];
        if (body.stream === true) return await askStream(messages, 0.6, req, res);
        return json(res, 200, { reply: await ask(messages, 0.6), model: MODEL });
      }

      const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
      if (!prompt) return json(res, 400, { error: 'Prompt is required.' });
      if (prompt.length > 12000) return json(res, 413, { error: 'Prompt is too long (max 12000 characters).' });
      const improved = await ask([{ role: 'system', content: IMPROVE[lang] }, { role: 'user', content: prompt }], 0.35);
      return json(res, 200, { prompt: improved, model: MODEL });
    } catch (e) {
      if (res.headersSent) { if (!res.writableEnded) res.end(); return; }
      const [status, payload] = errorBody(wrapAbort(e));
      return json(res, status, payload);
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'Method not allowed.' });

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return json(res, 400, { error: 'Bad request.' }); }
  if (pathname === '/') pathname = '/index.html';
  const file = path.basename(pathname);
  if (!allowed.has(file) || pathname.includes('..')) return json(res, 404, { error: 'Not found.' });
  const full = path.join(__dirname, file);
  fs.readFile(full, (err, content) => {
    if (err) return json(res, 404, { error: 'File not found.' });
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(full)] || 'application/octet-stream',
      'Cache-Control': file.endsWith('.html') ? 'no-cache' : 'public, max-age=3600'
    });
    if (req.method === 'HEAD') res.end(); else res.end(content);
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Orvane AI running at http://localhost:${PORT} | model=${MODEL} | API configured=${Boolean(API_KEY)}`);
});
