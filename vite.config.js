import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { media } from './src/data/animals.js'

// public/ also holds original exports and source photos. Ship only referenced files.
function releaseAssets() {
  const files = new Set(['fonts/Bebas-COPYRIGHT.txt', 'fonts/Manrope-COPYRIGHT.txt', 'fonts/OFL.txt'])
  for (const source of ['index.html', 'src/style.css']) {
    const text = readFileSync(source, 'utf8')
    for (const [, path] of text.matchAll(/\/((?:assets|fonts)\/[\w/-]+\.(?:png|webp|svg|ttf))\b/g)) files.add(path)
  }
  for (const [, file] of readFileSync('src/artwork.js', 'utf8').matchAll(/["']([\w-]+\.(?:webp|svg))["']/g)) {
    files.add('assets/figma/' + file)
  }
  for (const { path, poster } of media) {
    files.add(path)
    if (poster) files.add(poster)
  }
  for (const fileName of files) {
    this.emitFile({ type: 'asset', fileName, source: readFileSync('public/' + fileName) })
  }
}

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/zhivye-tropiki/' : '/',
  build: { copyPublicDir: false },
  plugins: [
    { name: 'release-assets', apply: 'build', generateBundle: releaseAssets },
  ],
}))
