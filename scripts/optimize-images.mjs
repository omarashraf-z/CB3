// Makes small WebP copies of the images you drop into public/characters/ and public/projects/.
// Runs before `npm run dev` and `npm run build`. Originals stay untouched; copies go to
// an "optimized" folder next to them (not committed). Only changed images are redone.
import { readdir, mkdir, stat } from 'node:fs/promises'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const FOLDERS = ['public/characters', 'public/projects']
const MAX = 1600 // longest side, px

for (const dir of FOLDERS) {
  let files
  try { files = await readdir(dir) } catch { continue }
  const out = join(dir, 'optimized')
  await mkdir(out, { recursive: true })
  for (const f of files) {
    if (!/\.(png|jpe?g|webp)$/i.test(f)) continue
    const src = join(dir, f)
    const dst = join(out, parse(f).name + '.webp')
    const [a, b] = await Promise.all([stat(src), stat(dst).catch(() => null)])
    if (b && b.mtimeMs >= a.mtimeMs) continue
    await sharp(src).resize(MAX, MAX, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 86, alphaQuality: 90 }).toFile(dst)
    const s = await stat(dst)
    console.log(`optimized ${src} → ${dst} (${Math.round(a.size / 1024)} KB → ${Math.round(s.size / 1024)} KB)`)
  }
}
