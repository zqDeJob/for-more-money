export function money(n, digits = 2) {
  if (n === null || n === undefined || n === '') return '—'
  return '¥' + Number(n).toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits })
}
export function pct(n, digits = 2) {
  if (n === null || n === undefined || n === '') return '—'
  const v = Number(n)
  return (v >= 0 ? '+' : '') + v.toFixed(digits) + '%'
}
export function num(n, digits = 2) {
  if (n === null || n === undefined || n === '') return '—'
  return Number(n).toFixed(digits)
}
export function cls(n) {
  const v = Number(n)
  return v > 0 ? 'up' : v < 0 ? 'down' : ''
}
