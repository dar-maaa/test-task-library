const STORAGE_KEY = 'the-library-theme';
const THEME_LIGHT = 'light';
const THEME_DARK = 'dark';

function getSavedTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved === THEME_DARK ? THEME_DARK : THEME_LIGHT;
}

function applyTheme(theme) {
  const nextTheme = theme === THEME_DARK ? THEME_DARK : THEME_LIGHT;
  document.documentElement.setAttribute('data-theme', nextTheme);
  // Keep the chosen theme after a reload
  localStorage.setItem(STORAGE_KEY, nextTheme);
}

export function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === THEME_DARK ? THEME_LIGHT : THEME_DARK;
  applyTheme(next);
  return next;
}

export function initTheme() {
  applyTheme(getSavedTheme());
}
