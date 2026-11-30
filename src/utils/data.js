const loaded = new Set()

export function loadScript(src) {
  return new Promise((resolve, reject) => {
    if (loaded.has(src)) return resolve()
    const el = document.createElement('script')
    el.src = src
    el.async = false
    el.onload = () => { loaded.add(src); resolve() }
    el.onerror = () => reject(new Error('无法加载数据文件：' + src))
    document.head.appendChild(el)
  })
}

export async function loadWorkspaceData() {
  const files = [
    { key: 'news', src: './投资资讯台/data/资讯数据.js', global: 'NEWS_DATA' },
    { key: 'dailyHistory', src: './投资资讯台/data/日报历史.js', global: 'DAILY_HISTORY' },
    { key: 'dividend', src: './红利日报/data/股息历史.js', global: 'DIVIDEND_HISTORY' },
    { key: 'mapData', src: './大盘云图/data/云图数据.js', global: 'MAP_DATA' },
    { key: 'fund', src: './基金配置台/data/基金数据.js', global: 'FUND_DATA' },
    { key: 'site', src: './关于/data/站点数据.js', global: 'SITE_INFO' },
    { key: 'gold', src: './黄金之家/data/黄金数据.js', global: 'GOLD_DATA' }
  ]
  const result = { errors: [] }
  await Promise.all(files.map(async (f) => {
    try {
      await loadScript(f.src)
      result[f.key] = window[f.global] || null
      if (!result[f.key]) result.errors.push(f.global + ' 为空')
    } catch (e) {
      result[f.key] = null
      result.errors.push(e.message)
    }
  }))
  // 版本发布记录：本地维护，无记录时为空数组 → 更新日志页显示「暂无内容」
  try {
    await loadScript('./关于/data/版本记录.js')
    result.releases = window.RELEASES || []
  } catch (e) {
    result.releases = []
  }
  // 浏览器只保留主题偏好
  return result
}
