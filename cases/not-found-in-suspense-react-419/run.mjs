// Builds the app, serves it with `next start`, and for each scenario reports
// the document's status and the page errors seen before and after clicking the
// not-found page's Link home.
import { spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const PORT = Number(process.env.PORT ?? 4319)
const ORIGIN = `http://localhost:${PORT}`
const RUNS = Number(process.env.RUNS ?? 3)
const filter = process.argv[2]

const NEXT = fileURLToPath(new URL('./node_modules/next/dist/bin/next', import.meta.url))
const build = spawnSync(process.execPath, [NEXT, 'build'], { stdio: ['ignore', 'ignore', 'inherit'] })
if (build.status !== 0) process.exit(build.status ?? 1)

const server = spawn(process.execPath, [NEXT, 'start', '-p', String(PORT)], { stdio: 'ignore' })
const stop = () => server.kill('SIGTERM')
process.on('exit', stop)
for (let i = 0; i < 60; i++) {
  try { await fetch(ORIGIN); break } catch { await new Promise((r) => setTimeout(r, 250)) }
}

const HOME = 'Back to the home page'
const scenarios = [
  {
    name: 'streamed: load unknown id, wait 5 s, no click',
    run: async (page) => { await page.goto(`${ORIGIN}/streamed/missing`); await page.getByRole('heading', { name: 'Page not found' }).waitFor(); await page.waitForTimeout(5000) },
  },
  {
    name: 'streamed: load unknown id, click the Link home',
    run: async (page, mark) => {
      await page.goto(`${ORIGIN}/streamed/missing`); await page.getByRole('heading', { name: 'Page not found' }).waitFor(); await page.waitForTimeout(1500)
      mark(); await page.getByRole('link', { name: HOME }).click(); await page.waitForURL(`${ORIGIN}/`); await page.waitForTimeout(2000)
    },
  },
  {
    name: 'streamed: reach unknown id by Link, then click the Link home',
    run: async (page, mark) => {
      await page.goto(`${ORIGIN}/`); await page.waitForTimeout(1000)
      await page.getByRole('link', { name: 'Streamed, unknown id' }).click(); await page.getByRole('heading', { name: 'Page not found' }).waitFor(); await page.waitForTimeout(1500)
      mark(); await page.getByRole('link', { name: HOME }).click(); await page.waitForURL(`${ORIGIN}/`); await page.waitForTimeout(2000)
    },
  },
  {
    name: 'blocking (control): load unknown id, click the Link home',
    run: async (page, mark) => {
      await page.goto(`${ORIGIN}/blocking/missing`); await page.getByRole('heading', { name: 'Page not found' }).waitFor(); await page.waitForTimeout(1500)
      mark(); await page.getByRole('link', { name: HOME }).click(); await page.waitForURL(`${ORIGIN}/`); await page.waitForTimeout(2000)
    },
  },
]

const status = async (path) => (await fetch(ORIGIN + path)).status
console.log(`next ${(await import('next/package.json', { with: { type: 'json' } })).default.version}`)
console.log(`GET /streamed/missing -> ${await status('/streamed/missing')} (first request), ${await status('/streamed/missing')} (second)`)
console.log(`GET /blocking/missing -> ${await status('/blocking/missing')} (first request), ${await status('/blocking/missing')} (second)\n`)

const browser = await chromium.launch()
for (const scenario of scenarios) {
  if (filter && !scenario.name.includes(filter)) continue
  let before = 0, after = 0, sample = ''
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext()
    const page = await context.newPage()
    let clicked = false
    page.on('pageerror', (error) => { if (clicked) after++; else before++; sample ||= String(error).slice(0, 90) })
    await scenario.run(page, () => { clicked = true })
    await context.close()
  }
  console.log(`${scenario.name}\n  page errors over ${RUNS} runs: ${before} before the click, ${after} after${sample ? `\n  ${sample}` : ''}\n`)
}
await browser.close()
stop()
