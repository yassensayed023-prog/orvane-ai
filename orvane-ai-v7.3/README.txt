ORVANE AI — VERSION 7.3

A bilingual (Arabic / English) learning site about AI, plus a small chat workspace that talks to a
model running on your own computer (Ollama by default).

PAGES
- index.html      Home
- knowledge.html  Understand AI (concepts, history, quick quiz)
- mastery.html    Use AI well (prompt framework, neural-network playground, prompt lab)
- orvane-ai.html  Chat workspace

RUN LOCALLY
1. Install Node.js 18 or newer.
2. Make sure Ollama is running and the model exists:  ollama list
3. Copy .env.example to .env and adjust it if needed (port, model, base URL).
4. In this folder run:  npm start
5. Open http://localhost:3000

If port 3000 is busy, stop the other server with Ctrl+C or change PORT in .env.
Never publish your .env file. The API key stays on the server and is never sent to the browser.

SETTINGS (.env)
- PORT                  Port to listen on (default 3000).
- ORVANE_API_BASE_URL   OpenAI-compatible endpoint (default: local Ollama, http://127.0.0.1:11434/v1).
- ORVANE_API_KEY        Required for remote providers. A local Ollama server needs no real key.
- ORVANE_MODEL          Model name (default qwen2.5:3b).
- TRUST_PROXY=1         Only if the server runs behind your own reverse proxy. It makes the
                        rate limiter use X-Forwarded-For. Leave it unset otherwise, because that
                        header can be forged by clients.

CHAT WORKSPACE
- Replies stream in live. Press the square button (or Esc) to stop a reply.
- Answers are rendered as Markdown (lists, headings, inline code, code blocks). All model output is
  HTML-escaped before rendering.
- The current conversation is saved in this browser only (localStorage) and restored on reload.
  "New conversation" (or Ctrl/Cmd+K) clears it.
- The sidebar shows the model name and turns red with "offline" when the model server can't be reached.

CHECK
  npm run check      JavaScript syntax check for all scripts.

STRUCTURE
- style.css      Learning pages (home, knowledge, mastery).
- workspace.css  Chat workspace.
- shared.css     Shared by all pages: page-transition overlay, scroll reveal, cursor glow, fail-safes.
- theme.css / theme.js   Light / dark theme, saved in the browser.
- transitions.js, interactions.js   Page transitions, scroll reveal, cursor glow.
- app.js         Learning pages: translations, prompt lab, quiz, canvases.
- workspace.js   Chat workspace.
- server.mjs     Static file server + /api/chat (streaming) + /api/improve-prompt + /api/health.

CHANGELOG
7.3
- Chat: live streaming, Markdown rendering, Stop button, saved conversation, offline indicator.
- Server: SSE streaming, real /api/health (reachable), safer rate limiting (TRUST_PROXY), larger
  request limit for long histories, request timeout reported as 504, cleaned .env loader.
- Home page: third path card and "Try Orvane AI" link are now translated; "two paths" text fixed.
- Prompt lab: generated prompts now contain real line breaks (they showed literal "\n" before).
- Removed dead chat code from app.js and unused chat styles from style.css.
- CSS: duplicated/conflicting blocks merged into the new shared.css; unused rules removed.
- Added no-JS / failed-JS fail-safes so the intro overlay can never block the page.
- Back button no longer leaves the transition overlay stuck (bfcache).
- Light theme now covers the prompt lab, banner, and neural playground.
- The workspace no longer loads Google Fonts (matches the other pages and the "local" promise).
- localStorage access wrapped in try/catch on the learning pages.

OLDER VERSIONS
7.2 cursor glow and reveal tweaks - 7.1 cache-busting - 7 Arabic/English workspace and ticker -
6 light/dark theme - 5 transitions - 4 workspace added as the fourth page.
