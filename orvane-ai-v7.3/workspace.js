const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// ---------- UI copy (English / Arabic) ----------
const workspaceCopy = {
  en: {
    langButton: 'عربي', workspace: 'WORKSPACE', newChat: 'New conversation', chat: 'AI Chat', discover: 'Discover',
    breadcrumb: 'Workspace', home: 'Home', private: 'Local session', local: 'Local intelligence', profile: 'Orvane workspace', edition: 'Personal edition',
    kicker: 'YOUR AI, REIMAGINED', welcomeTitle: 'Ideas become <em>extraordinary.</em>', welcomeCopy: 'A little curiosity can take you a long way.<br>What shall we explore today?',
    explainTitle: 'Explain anything', explainCopy: 'Make the complex feel simple', buildTitle: 'Build something', buildCopy: 'Code, create, and troubleshoot', ideasTitle: 'Find inspiration', ideasCopy: 'Turn a spark into a plan',
    placeholder: 'Ask Orvane anything…', composerHint: 'Thoughtful answers. Local processing.', disclaimer: 'Orvane can make mistakes. Check important information.',
    discoverKicker: 'EXPLORE YOUR POTENTIAL', discoverTitle: 'A world of <em>possibilities.</em>', discoverCopy: 'Choose a starting point. Your next idea is closer than you think.',
    learnTitle: 'Learn something new', learnCopy: 'Break big ideas into small, clear steps.', createTitle: 'Bring ideas to life', createCopy: 'Brainstorm, shape, and refine your next project.', thinkTitle: 'Find a way forward', thinkCopy: 'Untangle a challenge with a fresh perspective.', backChat: 'Start a conversation', footer: 'Made for curious minds',
    prompts: ['Explain a complex idea in simple words.', 'Help me write a clean, modern website using HTML, CSS, and JavaScript.', 'Help me brainstorm five original ideas for a project.'],
    featurePrompts: ['Teach me a new concept in a step-by-step lesson, starting with the basics.', 'Help me brainstorm a creative project. Ask me a few questions first.', 'Help me solve a problem by listing options, pros and cons, then recommend a practical next step.'],
    sendError: 'I couldn’t connect to the AI right now. Make sure Ollama is running, then try again.', toastError: 'Could not reach the AI model', thinking: 'Orvane is thinking',
    send: 'Send message', stop: 'Stop generating', stopped: 'Generation stopped', emptyReply: 'I could not generate a response this time.',
    offline: 'offline', checking: 'Checking model…', you: 'You', restored: 'Previous conversation restored'
  },
  ar: {
    langButton: 'English', workspace: 'مساحة العمل', newChat: 'محادثة جديدة', chat: 'محادثة AI', discover: 'اكتشف',
    breadcrumb: 'مساحة العمل', home: 'الرئيسية', private: 'جلسة محلية', local: 'ذكاء محلي', profile: 'مساحة Orvane', edition: 'النسخة الشخصية',
    kicker: 'ذكاؤك، برؤية جديدة', welcomeTitle: 'حوّل أفكارك إلى <em>شيء استثنائي.</em>', welcomeCopy: 'الفضول البسيط قد يأخذك بعيدًا.<br>ماذا نكتشف معًا اليوم؟',
    explainTitle: 'اشرح أي شيء', explainCopy: 'بسّط الأفكار المعقدة', buildTitle: 'ابنِ شيئًا جديدًا', buildCopy: 'برمجة وإبداع وحل للمشكلات', ideasTitle: 'ابحث عن الإلهام', ideasCopy: 'حوّل الفكرة إلى خطة',
    placeholder: 'اسأل Orvane عن أي شيء…', composerHint: 'إجابات مدروسة. معالجة محلية.', disclaimer: 'قد يخطئ Orvane؛ راجع المعلومات المهمة.',
    discoverKicker: 'اكتشف إمكاناتك', discoverTitle: 'عالم من <em>الاحتمالات.</em>', discoverCopy: 'اختر نقطة البداية؛ فكرتك التالية أقرب مما تتخيّل.',
    learnTitle: 'تعلّم شيئًا جديدًا', learnCopy: 'قسّم الأفكار الكبيرة إلى خطوات واضحة وصغيرة.', createTitle: 'حوّل الأفكار إلى واقع', createCopy: 'ابتكر مشروعك التالي وطوّره خطوة بخطوة.', thinkTitle: 'اعثر على طريقك', thinkCopy: 'حلّل التحديات من زاوية جديدة.', backChat: 'ابدأ محادثة', footer: 'صُنع للعقول الفضولية',
    prompts: ['اشرح فكرة معقدة بكلمات بسيطة.', 'ساعدني في كتابة موقع حديث ومنظم باستخدام HTML وCSS وJavaScript.', 'اقترح خمس أفكار أصلية لمشروع جديد.'],
    featurePrompts: ['علّمني مفهومًا جديدًا في درس خطوة بخطوة، بدءًا من الأساسيات.', 'ساعدني في ابتكار مشروع إبداعي، واسألني بعض الأسئلة أولًا.', 'ساعدني في حل مشكلة عبر عرض الخيارات والإيجابيات والسلبيات ثم اقتراح خطوة عملية.'],
    sendError: 'تعذّر الاتصال بالذكاء الاصطناعي الآن. تأكد من تشغيل Ollama ثم حاول مجددًا.', toastError: 'تعذّر الوصول إلى نموذج الذكاء الاصطناعي', thinking: 'يفكّر Orvane الآن',
    send: 'إرسال الرسالة', stop: 'إيقاف التوليد', stopped: 'تم إيقاف التوليد', emptyReply: 'لم أتمكن من إنشاء رد هذه المرة.',
    offline: 'غير متصل', checking: 'جارٍ فحص النموذج…', you: 'أنت', restored: 'تمت استعادة المحادثة السابقة'
  }
};

let workspaceLang = 'en';
try { workspaceLang = localStorage.getItem('orvaneLang') === 'ar' ? 'ar' : 'en'; } catch (_) {}
const tr = key => workspaceCopy[workspaceLang][key];

// ---------- elements & state ----------
const splash = $('#splash');
const appShell = $('#appShell');
const welcome = $('#welcome');
const conversation = $('#conversation');
const chatForm = $('#chatForm');
const promptInput = $('#promptInput');
const sendButton = $('#sendButton');
const charCount = $('#charCount');
const toast = $('#toast');
const modelLabel = $('#modelLabel');
const STORAGE_KEY = 'orvaneChat';
let messages = [];
let busy = false;
let abortController = null;
let epoch = 0; // bumps on every new chat so a cancelled reply can't leak into the next one
let toastTimer;
let health = null;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ---------- intro ----------
function finishIntro() {
  if (!splash.isConnected) return;
  splash.classList.add('leaving');
  appShell.classList.add('ready');
  setTimeout(() => splash.remove(), 1000);
}
window.addEventListener('load', () => setTimeout(finishIntro, 2100));
setTimeout(finishIntro, 4500);

// ---------- model health ----------
function renderHealth() {
  const card = $('.model-card');
  if (!health) { modelLabel.textContent = tr('checking'); return; }
  const offline = health.reachable === false;
  modelLabel.textContent = (health.model || 'Local model') + (offline ? ` · ${tr('offline')}` : '');
  card?.classList.toggle('offline', offline);
}
async function checkHealth() {
  try {
    const response = await fetch('/api/health');
    health = await response.json();
  } catch {
    health = { model: 'Local model', reachable: false };
  }
  renderHealth();
}

// ---------- safe Markdown rendering ----------
function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function inlineMd(text) {
  return text
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>');
}
// Everything is HTML-escaped first, so model output can never inject markup or scripts.
function renderMarkdown(source) {
  const blocks = [];
  const text = escapeHtml(source).replace(/```([\w+#.-]*)[^\S\n]*\n?([\s\S]*?)(```|$)/g, (_m, _lang, code) => {
    blocks.push(`<pre><code>${code.replace(/\n$/, '')}</code></pre>`);
    return `\u0000${blocks.length - 1}\u0000`;
  });
  let html = '';
  let para = [];
  let list = null;
  const flushPara = () => { if (para.length) { html += `<p>${para.map(inlineMd).join('<br>')}</p>`; para = []; } };
  const flushList = () => { if (list) { html += `<${list.type}>${list.items.map(i => `<li>${inlineMd(i)}</li>`).join('')}</${list.type}>`; list = null; } };
  for (const line of text.split('\n')) {
    let m;
    if (/^\u0000\d+\u0000$/.test(line.trim())) { flushPara(); flushList(); html += line.trim(); continue; }
    if ((m = line.match(/^\s{0,3}(#{1,3})\s+(.*)$/))) { flushPara(); flushList(); const level = m[1].length + 2; html += `<h${level}>${inlineMd(m[2])}</h${level}>`; continue; }
    if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; }
      list.items.push(m[1]); continue;
    }
    if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
      flushPara();
      if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; }
      list.items.push(m[1]); continue;
    }
    if (!line.trim()) { flushPara(); flushList(); continue; }
    flushList();
    para.push(line);
  }
  flushPara(); flushList();
  return html.replace(/\u0000(\d+)\u0000/g, (_m, i) => blocks[Number(i)]);
}

// ---------- persistence (this browser only) ----------
function saveChat() {
  try {
    if (!messages.length) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-60)));
  } catch (_) {}
}
function loadChat() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter(m => m && ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content) : [];
  } catch (_) { return []; }
}

// ---------- views ----------
function setView(view) {
  $$('.view').forEach(section => section.classList.add('hidden'));
  $(`#${view}View`)?.classList.remove('hidden');
  $$('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.view === view));
  $('#topTitle').textContent = view === 'discover' ? tr('discover') : tr('chat');
  $('#sidebar').classList.remove('open');
}

function startNewChat() {
  epoch++;
  abortController?.abort();
  messages = [];
  saveChat();
  conversation.replaceChildren();
  conversation.classList.add('hidden');
  welcome.classList.remove('hidden');
  promptInput.value = '';
  updateComposer();
  promptInput.focus();
  setView('chat');
}

function updateComposer() {
  charCount.textContent = `${promptInput.value.length} / 4000`;
  promptInput.style.height = 'auto';
  promptInput.style.height = `${Math.min(promptInput.scrollHeight, 150)}px`;
  // While generating, the send button turns into a Stop button and must stay clickable.
  sendButton.disabled = !busy && !promptInput.value.trim();
  sendButton.classList.toggle('is-stop', busy);
  sendButton.setAttribute('aria-label', busy ? tr('stop') : tr('send'));
  sendButton.title = busy ? tr('stop') : '';
  const icon = sendButton.firstElementChild;
  if (icon) icon.textContent = busy ? '■' : '↑';
}

function setAssistantText(el, text) {
  el.classList.add('rendered');
  el.innerHTML = renderMarkdown(text);
}

function addMessage(role, content, typing = false) {
  const wrapper = document.createElement('article');
  wrapper.className = `message ${role}`;
  const avatar = document.createElement('div');
  avatar.className = 'message-avatar';
  avatar.textContent = role === 'user' ? 'Y' : '✧';
  const body = document.createElement('div');
  body.className = 'message-body';
  const name = document.createElement('div');
  name.className = 'message-name';
  name.textContent = role === 'user' ? tr('you') : 'Orvane AI';
  const text = document.createElement('div');
  text.className = 'message-text';
  text.dir = 'auto';
  if (typing) {
    text.innerHTML = `<div class="typing-dots" aria-label="${tr('thinking')}"><i></i><i></i><i></i></div>`;
  } else if (role === 'assistant') {
    setAssistantText(text, content);
  } else {
    text.textContent = content;
  }
  body.append(name, text);
  wrapper.append(avatar, body);
  conversation.append(wrapper);
  conversation.scrollTop = conversation.scrollHeight;
  return { wrapper, text };
}

function showConversation() {
  welcome.classList.add('hidden');
  conversation.classList.remove('hidden');
}

// ---------- streaming ----------
async function streamReply(content, onText, signal) {
  const response = await fetch('/api/chat', {
    method: 'POST', signal,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: content, history: messages.slice(-12), language: workspaceLang, stream: true })
  });
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || data.details || `Request failed (${response.status})`);
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let nl;
    while ((nl = buffer.indexOf('\n')) >= 0) {
      const line = buffer.slice(0, nl).trim();
      buffer = buffer.slice(nl + 1);
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      let event;
      try { event = JSON.parse(payload); } catch { continue; }
      if (event === '[DONE]') return full;
      if (event.error) throw Object.assign(new Error(event.error), { partial: full });
      if (event.delta) { full += event.delta; onText(full); }
    }
  }
  return full;
}

async function sendMessage(rawText) {
  const content = rawText.trim();
  if (!content || busy) return;
  showConversation();
  setView('chat');
  messages.push({ role: 'user', content });
  addMessage('user', content);
  promptInput.value = '';
  busy = true;
  updateComposer();
  const pending = addMessage('assistant', '', true);
  abortController = new AbortController();
  const myEpoch = epoch;
  let partial = '';
  let frame = 0;
  const render = text => {
    partial = text;
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      setAssistantText(pending.text, partial);
      conversation.scrollTop = conversation.scrollHeight;
    });
  };
  try {
    const reply = (await streamReply(content, render, abortController.signal)).trim();
    cancelAnimationFrame(frame);
    if (!reply) {
      pending.text.textContent = tr('emptyReply');
    } else {
      setAssistantText(pending.text, reply);
      messages.push({ role: 'assistant', content: reply });
    }
  } catch (error) {
    cancelAnimationFrame(frame);
    const text = (partial || error.partial || '').trim();
    if (myEpoch !== epoch) {
      // The conversation was reset while this reply was generating: drop it.
    } else if (error.name === 'AbortError') {
      // The user pressed Stop (or started a new chat): keep whatever was already generated.
      if (text) { setAssistantText(pending.text, text); messages.push({ role: 'assistant', content: text }); showToast(tr('stopped')); }
      else pending.wrapper.remove();
    } else if (text) {
      setAssistantText(pending.text, text);
      messages.push({ role: 'assistant', content: text });
      showToast(tr('toastError'));
    } else {
      pending.text.classList.remove('rendered');
      pending.text.textContent = `${tr('sendError')}\n\n${error.message}`;
      showToast(tr('toastError'));
      messages.pop(); // the failed question is not part of the history sent next time
    }
  } finally {
    if (myEpoch === epoch) abortController = null;
    busy = false;
    if (myEpoch === epoch) saveChat();
    updateComposer();
    promptInput.focus();
    conversation.scrollTop = conversation.scrollHeight;
  }
}

// ---------- events ----------
chatForm.addEventListener('submit', event => {
  event.preventDefault();
  if (busy) return;
  sendMessage(promptInput.value);
});
sendButton.addEventListener('click', event => {
  if (busy) { event.preventDefault(); abortController?.abort(); }
});
promptInput.addEventListener('input', updateComposer);
promptInput.addEventListener('keydown', event => {
  if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    if (!busy) chatForm.requestSubmit();
  }
});
$('#newChat').addEventListener('click', startNewChat);
$$('[data-view]').forEach(button => button.addEventListener('click', () => setView(button.dataset.view)));
$$('[data-prompt]').forEach(button => button.addEventListener('click', () => {
  setView('chat');
  sendMessage(button.dataset.prompt);
}));
$('#discoverChat').addEventListener('click', () => { setView('chat'); promptInput.focus(); });
$('#mobileMenu').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
document.addEventListener('keydown', event => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    startNewChat();
  }
  if (event.key === 'Escape') {
    $('#sidebar').classList.remove('open');
    if (busy) abortController?.abort();
  }
});

// ---------- localization of the UI chrome ----------
function applyWorkspaceLanguage(nextLang) {
  workspaceLang = nextLang === 'ar' ? 'ar' : 'en';
  const t = workspaceCopy[workspaceLang];
  const root = document.documentElement;
  root.lang = workspaceLang;
  root.dir = workspaceLang === 'ar' ? 'rtl' : 'ltr';
  document.body.dir = root.dir;
  const set = (selector, value, html = false) => {
    const el = document.querySelector(selector);
    if (el) html ? el.innerHTML = value : el.textContent = value;
  };
  const label = (selector, value) => { const el = document.querySelector(selector); if (el) el.setAttribute('aria-label', value); };
  const ar = workspaceLang === 'ar';
  set('#langBtn', t.langButton);
  label('#langBtn', ar ? 'تغيير اللغة إلى الإنجليزية' : 'Switch language to Arabic');
  label('.home-return', ar ? 'العودة إلى الصفحة الرئيسية' : 'Return to homepage');
  label('#mobileMenu', ar ? 'فتح القائمة' : 'Open menu');
  set('#workspaceLabel', t.workspace);
  set('.new-chat-label', t.newChat);
  set('[data-view="chat"] .nav-label', t.chat);
  set('[data-view="discover"] .nav-label', t.discover);
  set('#breadcrumbWorkspace', t.breadcrumb);
  set('#topTitle', document.querySelector('#discoverView:not(.hidden)') ? t.discover : t.chat);
  set('.home-return-label', t.home);
  set('.private-label', t.private);
  set('#localIntelligenceLabel', t.local);
  set('#profileTitle', t.profile);
  set('#profileEdition', t.edition);
  set('.welcome-kicker-text', t.kicker);
  set('#welcomeTitle', t.welcomeTitle, true);
  set('#welcomeCopy', t.welcomeCopy, true);
  set('#suggestExplainTitle', t.explainTitle); set('#suggestExplainCopy', t.explainCopy);
  set('#suggestBuildTitle', t.buildTitle); set('#suggestBuildCopy', t.buildCopy);
  set('#suggestIdeasTitle', t.ideasTitle); set('#suggestIdeasCopy', t.ideasCopy);
  set('.composer-hint-label', t.composerHint);
  set('#disclaimer', t.disclaimer);
  set('.discover-kicker', t.discoverKicker);
  set('#discoverTitle', t.discoverTitle, true); set('#discoverCopy', t.discoverCopy);
  set('#featureLearnTitle', t.learnTitle); set('#featureLearnCopy', t.learnCopy);
  set('#featureCreateTitle', t.createTitle); set('#featureCreateCopy', t.createCopy);
  set('#featureThinkTitle', t.thinkTitle); set('#featureThinkCopy', t.thinkCopy);
  set('.back-to-chat-label', t.backChat); set('.footer-tagline', t.footer);
  promptInput.placeholder = t.placeholder;
  promptInput.setAttribute('aria-label', t.placeholder);
  promptInput.dir = root.dir;
  let suggestionIndex = 0, featureIndex = 0;
  $$('[data-prompt]').forEach(button => {
    if (button.classList.contains('feature-card')) { if (t.featurePrompts[featureIndex]) button.dataset.prompt = t.featurePrompts[featureIndex]; featureIndex++; }
    else if (button.classList.contains('suggestion')) { if (t.prompts[suggestionIndex]) button.dataset.prompt = t.prompts[suggestionIndex]; suggestionIndex++; }
  });
  // Existing user messages keep their text; only the author label follows the UI language.
  $$('.message.user .message-name').forEach(el => { el.textContent = t.you; });
  document.title = ar ? 'Orvane AI — مساحة الذكاء الاصطناعي' : 'Orvane AI — Intelligence, in motion';
  updateComposer();
  renderHealth();
  try { localStorage.setItem('orvaneLang', workspaceLang); } catch (_) {}
}
$('#langBtn')?.addEventListener('click', () => applyWorkspaceLanguage(workspaceLang === 'ar' ? 'en' : 'ar'));

// ---------- start ----------
applyWorkspaceLanguage(workspaceLang);
checkHealth();
updateComposer();

// Restore the previous conversation of this browser, if there is one.
const savedMessages = loadChat();
if (savedMessages.length) {
  messages = savedMessages;
  showConversation();
  messages.forEach(m => addMessage(m.role, m.content));
}
