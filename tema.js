'use strict';
(() => {
  const key = 'fari-vii.pokemon-ita.theme';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const bar = document.querySelector('meta[name="theme-color"]');
  let button, preference;

  function apply() {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    bar.content = dark ? '#15213b' : '#f5f8ff';
    if (button) {
      button.setAttribute('aria-pressed', String(dark));
      button.title = dark ? 'Passa al tema chiaro' : 'Passa al tema scuro';
    }
  }

  // Applica il tema prima che il browser disegni la pagina.
  try { preference = localStorage.getItem(key); } catch {}
  apply();
  if (system.addEventListener) system.addEventListener('change', apply);
  else system.addListener(apply);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = event.newValue;
    apply();
  });
  document.addEventListener('DOMContentLoaded', () => {
    button = document.querySelector('.theme-switch');
    apply();
    button.hidden = false;
    button.addEventListener('click', () => {
      preference = root.dataset.theme === 'dark' ? 'light' : 'dark';
      apply();
      try { localStorage.setItem(key, preference); } catch {}
    });
  });
})();
