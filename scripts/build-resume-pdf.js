/**
 * Prints every resume version on /resume to its PDF in public/.
 *   npm run build && npx next start -p 3100
 *   npm run resume:pdf
 * Uses BASE_URL if set. Also puts a copy next to the Word files: the general one
 * in the project folder, the others in resumes/. Writes nothing if a version is
 * longer than one page, or if a line other than the summary wraps.
 */
const fs = require('fs')
const path = require('path')
const puppeteer = require('puppeteer-core')

const BASE = process.env.BASE_URL || 'http://localhost:3100'
const ROOT = path.join(__dirname, '..')
// Letter width minus the side margins in globals.css (7.1in), at 96 dots per inch
const TEXT_WIDTH = 682

async function print(page, url, file) {
  const title = await page.$eval('.resume-title', (el) => el.textContent).catch(() => null)
  if (!title) throw new Error(`${BASE + url} is not this site's resume page`)

  await page.emulateMediaType('print')
  const wraps = await page.evaluate(async () => {
    await document.fonts.ready
    document.title = `${document.querySelector('.resume-name').textContent} - ${document.querySelector('.resume-title').textContent}`
    return [...document.querySelectorAll('.resume-doc :is(h1, h2, h3, p:not(.resume-summary), li)')]
      .filter((el) => {
        const text = document.createRange()
        text.selectNodeContents(el)
        const rows = [...text.getClientRects()].map((r) => r.bottom)
        return Math.max(...rows) - Math.min(...rows) > 6
      })
      .map((el) => el.textContent)
  })
  if (wraps.length) throw new Error(`${url}: shorten these in lib/resume.ts, they wrap:\n  ${wraps.join('\n  ')}`)

  const pdf = Buffer.from(await page.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }))
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length
  if (pages !== 1) throw new Error(`${url} is ${pages} pages, expected 1. Trim lib/resume.ts.`)
  return { file, pdf, folder: url === '/resume' ? ROOT : path.join(ROOT, 'resumes') }
}

async function run() {
  const browser = await puppeteer.launch({ channel: 'chrome', headless: true })
  try {
    const page = await browser.newPage()
    await page.setViewport({ width: TEXT_WIDTH, height: 960 })
    await page.goto(`${BASE}/resume`, { waitUntil: 'networkidle0' })
    const urls = await page.$$eval('.resume-tabs a', (tabs) => tabs.map((a) => a.getAttribute('href')))
    if (!urls.length) throw new Error(`${BASE}/resume is not this site's resume page`)

    const done = []
    for (const url of urls) {
      await page.emulateMediaType('screen')
      if (page.url() !== BASE + url) await page.goto(BASE + url, { waitUntil: 'networkidle0' })
      const file = await page.$eval('.resume-bar .btn-primary', (a) => a.getAttribute('href').slice(1))
      done.push(await print(page, url, file))
    }
    for (const { file, pdf, folder } of done) {
      fs.mkdirSync(folder, { recursive: true })
      fs.writeFileSync(path.join(ROOT, 'public', file), pdf)
      fs.writeFileSync(path.join(folder, file), pdf)
      console.log(`OK: ${file}, 1 page, ${Math.round(pdf.length / 1024)} KB`)
    }
  } finally {
    await browser.close()
  }
}

run().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
