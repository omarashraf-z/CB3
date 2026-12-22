// Makes small WebP copies of the images you drop into public/characters/ and public/projects/.
// Runs before `npm run dev` and `npm run build`. Originals stay untouched; copies go to
// an "optimized" folder next to them (not committed). Only changed images are redone.
import { readdir, mkdir, stat, writeFile } from 'node:fs/promises'
import { join, parse } from 'node:path'
import sharp from 'sharp'

const FOLDERS = ['public/characters', 'public/projects']
// Longest side, px. High enough that a sharp original is never shrunk below what a Retina screen
// shows (a photo opened on its own can be ~2000 device pixels across), low enough to stay light.
const MAX = 2560
// Photos get a higher quality than drawings: re-compressing an already-compressed JPEG softens it.
const QUALITY = { 'public/characters': 86, 'public/projects': 92 }
// Bump when the settings above change, so every copy is redone once.
const VERSION = 2

for (const dir of FOLDERS) {
  let files
  try { files = await readdir(dir) } catch { continue }
  const out = join(dir, 'optimized')
  await mkdir(out, { recursive: true })
  for (const f of files) {
    if (!/\.(png|jpe?g|webp)$/i.test(f)) continue
    const src = join(dir, f)
    const dst = join(out, parse(f).name + '.webp')
    const stamp = join(out, `.v${VERSION}`)
    const [a, b, v] = await Promise.all([stat(src), stat(dst).catch(() => null), stat(stamp).catch(() => null)])
    if (b && v && b.mtimeMs >= a.mtimeMs) continue
    await sharp(src).resize(MAX, MAX, { fit: 'inside', withoutEnlargement: true })
      .webp({ quality: QUALITY[dir] ?? 86, alphaQuality: 90, smartSubsample: true }).toFile(dst)
    const s = await stat(dst)
    console.log(`optimized ${src} → ${dst} (${Math.round(a.size / 1024)} KB → ${Math.round(s.size / 1024)} KB)`)
  }
  await writeFile(join(out, `.v${VERSION}`), '')
}
