// Starts next dev, clicks "Run the sequence" in fresh browser contexts, and
// counts the conditional use() errors in the browser console.
// Exits 0 only when every run logged the error.
import { spawn } from 'node:child_process'
import { chromium } from 'playwright'

const APP = 'http://localhost:3211'
const RUNS = Number(process.env.RUNS ?? 3)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const args = ['next', 'dev', '-p', '3211']
if (process.env.WEBPACK) args.push('--webpack')
const server = spawn('npx', args, { stdio: ['ignore', 'pipe', 'inherit'], detached: true })
const stop = () => { try { process.kill(-server.pid) } catch {} }
process.on('exit', stop)
process.on('SIGINT', () => process.exit(1))
await new Promise((resolve, reject) => {
  server.stdout.on('data', (chunk) => { if (String(chunk).includes('Ready')) resolve() })
  server.on('exit', () => reject(new Error('next dev exited before it was ready')))
})

const browser = await chromium.launch()
const rows = []
let sample
for (let i = 1; i <= RUNS; i++) {
  const page = await (await browser.newContext()).newPage()
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto(APP)
  await sleep(1500)
  await page.click('#run')
  await page.waitForFunction(() => document.querySelector('#status').textContent === 'done', null, { timeout: 60000 })
  await sleep(3500) // the held navigation response lands
  const found = errors.filter((e) => e.includes('did not call use()'))
  sample ??= found[0]
  rows.push({ run: i, 'conditional use() errors': found.length, 'other errors': errors.length - found.length, 'item 1 shown': await page.locator('#item-1').isVisible() })
  await page.context().close()
}
await browser.close()
console.table(rows)
if (sample) console.log(sample)
process.exit(rows.every((r) => r['conditional use() errors'] > 0) ? 0 : 1)
