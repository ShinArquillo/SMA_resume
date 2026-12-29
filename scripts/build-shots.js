/**
 * Makes the project pictures the site shows, from the originals in public/images/projects.
 *
 *   npm run shots
 *
 * Every picture becomes a few small WebP files in public/shots, ready to send as they are, so
 * no visitor waits for a server to convert one. The file name carries a fingerprint of the
 * picture, which lets browsers keep it for good (see vercel.json). Sizes, fingerprints and a
 * tiny blurred preview of each go to lib/shots.ts. Run it again after changing an original.
 */
const fs = require('fs')
const path = require('path')
const crypto = require('crypto')
const sharp = require('sharp')

const FROM = path.join(__dirname, '../public/images/projects')
const TO = path.join(__dirname, '../public/shots')
const LIST = path.join(__dirname, '../lib/shots.ts')
/** Gallery cards and normal screens, phones, sharp desktop screens. */
const WIDTHS = [720, 1080, 1440]
const WEBP = { quality: 82, effort: 6, smartSubsample: true }

async function build(file) {
  const name = path.parse(file).name
  const input = fs.readFileSync(path.join(FROM, file))
  const { width, height } = await sharp(input).metadata()
  const solid = (await sharp(input).stats()).isOpaque
  const picture = () => (solid ? sharp(input).removeAlpha() : sharp(input))

  // Never larger than the original
  const most = Math.min(width, WIDTHS[WIDTHS.length - 1])
  const widths = [...WIDTHS.filter((w) => w < most), most]
  const id = crypto.createHash('sha1').update(input).update(JSON.stringify([WIDTHS, WEBP])).digest('hex').slice(0, 8)
  let bytes = 0
  for (const w of widths) {
    const out = await picture().resize({ width: w }).webp(WEBP).toBuffer()
    fs.writeFileSync(path.join(TO, `${name}-${w}.${id}.webp`), out)
    bytes += out.length
  }
  // See-through pictures get no preview: it would show behind them
  const blur = solid
    ? `data:image/webp;base64,${(await picture().resize({ width: 16 }).webp({ quality: 40 }).toBuffer()).toString('base64')}`
    : ''
  return { file, entry: { id, width, height, widths, blur }, bytes }
}

async function main() {
  fs.mkdirSync(TO, { recursive: true })
  for (const old of fs.readdirSync(TO)) if (old.endsWith('.webp')) fs.unlinkSync(path.join(TO, old))

  const files = fs.readdirSync(FROM).filter((f) => /\.(png|jpe?g)$/i.test(f)).sort()
  const made = []
  // Three at a time, which is quick without filling the memory
  const worker = async (_, start) => {
    for (let i = start; i < files.length; i += 3) made[i] = await build(files[i])
  }
  await Promise.all([0, 0, 0].map(worker))

  const lines = made.map(({ file, entry: e }) =>
    `  '/images/projects/${file}': { id: '${e.id}', width: ${e.width}, height: ${e.height}, widths: [${e.widths.join(', ')}], blur: '${e.blur}' },`)
  fs.writeFileSync(LIST, `// Made by scripts/build-shots.js (npm run shots). Do not edit by hand.

export type Shot = {
  /** Fingerprint in the file names */
  id: string
  /** Size of the original */
  width: number
  height: number
  widths: number[]
  /** A tiny blurred preview, or '' for a see-through picture */
  blur: string
}

export const shots: Record<string, Shot> = {
${lines.join('\n')}
}
`)
  const before = files.reduce((sum, f) => sum + fs.statSync(path.join(FROM, f)).size, 0)
  const after = made.reduce((sum, m) => sum + m.bytes, 0)
  console.log(`${files.length} pictures: ${(before / 1048576).toFixed(1)} MB of originals, ${(after / 1048576).toFixed(1)} MB in all sizes`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
