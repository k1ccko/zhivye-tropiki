// Optional, self-contained local review copy. No network or server required.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { extname } from 'node:path'

const read = file => readFileSync(file, 'utf8')
function dataUrl(path) {
  const type = { '.svg': 'image/svg+xml', '.png': 'image/png', '.ttf': 'font/ttf' }[extname(path)]
  if (!type) throw new Error('Unsupported asset: ' + path)
  return 'data:' + type + ';base64,' + readFileSync('public' + path).toString('base64')
}

const css = read('src/style.css').replace(/url\((\/[^)]+)\)/g, (_, file) => 'url("' + dataUrl(file) + '")')
const art = read('src/artwork.js')
const images = Object.fromEntries([...art.matchAll(/[\x22'](\w+\.svg)[\x22']/g)]
  .map(([, file]) => [file, dataUrl('/assets/figma/' + file)]))
const script = [
  'const assets = ' + JSON.stringify(images),
  art.replace(/^const assetUrl = .*$/m, 'const assetUrl = file => assets[file]'),
  read('src/config.js'),
  read('src/main.js').replace(/^import .*$/gm, ''),
].join('\n')
const licenses = ['Bebas-COPYRIGHT.txt', 'Manrope-COPYRIGHT.txt', 'OFL.txt']
  .map(file => read('public/fonts/' + file)).join('\n')
const page = read('index.html')
  .replace('<head>', () => '<head>\n<!--\n' + licenses + '\n-->')
  .replace(/<link rel="preload".*?>/, '')
  .replace(/(src|href)="(\/(?:assets|fonts)\/[^"]+)"/g, (_, key, path) => key + '="' + dataUrl(path) + '"')
  .replace(/<link rel="stylesheet".*?>/, () => '<style>' + css + '</style>')
  .replace(/<script type="module".*?<\/script>/, () => '<script type="module">' + script + '</script>')

if (page.includes('/assets/figma/')) throw new Error('Offline preview has external references')
mkdirSync('dist', { recursive: true })
writeFileSync('dist/tropiki.html', page)

