const KEY = 'fmh-theme'

function prefersDark() {
  return !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
}

export function getTheme() {
  try { return localStorage.getItem(KEY) || 'system' } catch (e) { return 'system' }
}

export function applyTheme(theme) {
  const resolved = theme === 'system' ? (prefersDark() ? 'dark' : 'light') : theme
  document.documentElement.dataset.theme = resolved
  window.dispatchEvent(new CustomEvent('fmm-theme-change', { detail: resolved }))
}

export function setTheme(theme) {
  try { localStorage.setItem(KEY, theme) } catch (e) { /* 隐私模式下忽略 */ }
  applyTheme(theme)
}

export function initTheme() {
  applyTheme(getTheme())
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    if (mq.addEventListener) mq.addEventListener('change', () => {
      if (getTheme() === 'system') applyTheme('system')
    })
  }
}
