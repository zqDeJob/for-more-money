import {
  copyFileSync, existsSync, readFileSync, writeFileSync,
  readdirSync, unlinkSync
} from 'node:fs'
import { resolve } from 'node:path'

const root = process.cwd()
const built = resolve(root, 'dist/app.html')
const target = resolve(root, 'index.html')
const faviconSrc = resolve(root, 'favicon.svg')

if (!existsSync(built)) {
  console.error('[publish] 构建产物不存在：dist/app.html')
  process.exit(1)
}
if (!existsSync(faviconSrc)) {
  console.error('[publish] favicon 源文件不存在：favicon.svg')
  process.exit(1)
}

// Vite 会把 app.html 里的 <link rel="icon" href="./favicon.svg"> 输出成带 hash 的
// 外部 asset（dist/favicon-xxxx.svg），而 viteSingleFile 只内联 JS/CSS，不会内联它。
// 根目录 index.html 旁边没有这个 hash 文件，file:// 双击打开时图标就会丢。
// 所以发布时统一把 favicon.svg 压成 data URI 写回产物，保证单文件真正自包含。
function toSvgDataUri(svg) {
  const min = svg
    .replace(/<!--[\s\S]*?-->/g, '')   // 去注释
    .replace(/>\s+</g, '><')            // 去标签间换行缩进
    .replace(/\s{2,}/g, ' ')            // 压缩连续空白
    .trim()
  // encodeURIComponent 会把 # < > " % 等全部转义；单引号需手动补，避免属性闭合歧义
  return 'data:image/svg+xml,' + encodeURIComponent(min).replace(/'/g, '%27')
}

const href = toSvgDataUri(readFileSync(faviconSrc, 'utf8'))
const iconTag = `<link rel="icon" type="image/svg+xml" href="${href}">`
const iconLinkRe = /<link[^>]*rel=["']icon["'][^>]*>/gi

let html = readFileSync(built, 'utf8')
if (!iconLinkRe.test(html)) {
  console.error('[publish] 构建产物里没有找到 favicon link，请检查 app.html')
  process.exit(1)
}
iconLinkRe.lastIndex = 0
html = html.replace(iconLinkRe, iconTag)

// dist/app.html 与根目录 index.html 写入同一份自包含产物
writeFileSync(built, html, 'utf8')
copyFileSync(built, target)

// 清掉 Vite 生成的带 hash 的外部 favicon，让 dist/ 只留一个单文件
let removed = 0
for (const name of readdirSync(resolve(root, 'dist'))) {
  if (/^favicon-.*\.svg$/i.test(name)) {
    unlinkSync(resolve(root, 'dist', name))
    removed++
  }
}

console.log(`[publish] FMM favicon 已内联为 data URI（${(Buffer.byteLength(href, 'utf8') / 1024).toFixed(2)} kB），清理外部 asset ${removed} 个`)
console.log('[publish] 已把单文件产物写入根目录 index.html（可直接双击打开）')
