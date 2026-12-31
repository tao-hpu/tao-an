// GitHub Pages serves /music from music.html but resolves /music/ to
// music/index.html, which Next does not emit with trailingSlash: false.
// Copy each page there so both forms load. Canonical tags keep the slashless URL.
import { copyFile, mkdir, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const out = fileURLToPath(new URL('../out', import.meta.url))
const pages = (await readdir(out, { recursive: true })).filter(
  (f) => f.endsWith('.html') && path.basename(f) !== 'index.html' && f !== '404.html',
)

await Promise.all(
  pages.map(async (page) => {
    const dir = path.join(out, page.slice(0, -'.html'.length))
    await mkdir(dir, { recursive: true })
    await copyFile(path.join(out, page), path.join(dir, 'index.html'))
  }),
)
console.log(`Trailing-slash copies: ${pages.length}`)
