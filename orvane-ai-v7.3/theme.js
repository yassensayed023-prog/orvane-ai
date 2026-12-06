(() => {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('[data-theme-toggle]')];
  const meta = document.querySelector('meta[name="theme-color"]');
  let saved = null;
  try { saved = localStorage.getItem('orvaneTheme'); } catch (_) {}
  const initial = saved === 'light' || saved === 'dark' ? saved : 'dark';

  function applyTheme(theme, announce = false) {
    const light = theme === 'light';
    root.dataset.theme = light ? 'light' : 'dark';
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(light));
      button.setAttribute('aria-label', light ? 'التبديل إلى الوضع الداكن / Switch to dark mode' : 'التبديل إلى الوضع الفاتح / Switch to light mode');
      button.title = light ? 'Switch to dark mode / التبديل للوضع الداكن' : 'Switch to light mode / التبديل للوضع الفاتح';
      const icon = button.querySelector('.theme-toggle-icon');
      const label = button.querySelector('.theme-toggle-label');
      if (icon) icon.textContent = light ? '☾' : '☼';
      if (label) {
        const en = root.lang === 'en';
        label.textContent = light ? (en ? 'Dark mode' : 'الوضع الداكن') : (en ? 'Light mode' : 'الوضع الفاتح');
      }
    });
    if (meta) meta.setAttribute('content', light ? '#f4f7ff' : (document.querySelector('.splash') ? '#080910' : '#070812'));
    try { localStorage.setItem('orvaneTheme', light ? 'light' : 'dark'); } catch (_) {}
    if (announce) {
      const message = light ? (root.lang === 'en' ? 'Light theme enabled' : 'تم تفعيل الوضع الفاتح') : (root.lang === 'en' ? 'Dark theme enabled' : 'تم تفعيل الوضع الداكن');
      let status = document.getElementById('themeStatus');
      if (!status) { status = document.createElement('span'); status.id = 'themeStatus'; status.className = 'theme-status'; status.setAttribute('role','status'); document.body.append(status); }
      status.textContent = message;
      status.classList.add('visible');
      clearTimeout(status._hideTimer);
      status._hideTimer = setTimeout(() => status.classList.remove('visible'), 1700);
    }
  }
  applyTheme(initial);
  setTimeout(() => applyTheme(root.dataset.theme || initial), 0);
  buttons.forEach(button => button.addEventListener('click', () => applyTheme(root.dataset.theme === 'light' ? 'dark' : 'light', true)));
  // Keep translated labels accurate when the Arabic/English switch is used.
  document.getElementById('langBtn')?.addEventListener('click', () => setTimeout(() => applyTheme(root.dataset.theme || initial), 0));
})();
