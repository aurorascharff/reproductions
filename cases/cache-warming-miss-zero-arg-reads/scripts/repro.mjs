// Builds the app, starts it, and loads /story in a browser three ways: Draft
// Mode off, on, and off again. Each load prefetches the nav's link to /teams.
// Counts every "Unexpected cache miss" line the server logs, per condition.
import { spawn, spawnSync } from 'node:child_process'
import { chromium } from 'playwright'

const APP = 'http://127.0.0.1:3210'
const LOADS = Number(process.env.LOADS ?? 4)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const children = []
const run = (cmd, args, onLine) => {
  const child = spawn(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], env: process.env })
  children.push(child)
  for (const stream of [child.stdout, child.stderr]) {
    let rest = ''
    stream.on('data', (chunk) => {
      const lines = (rest + chunk).split('\n')
      rest = lines.pop()
      for (const line of lines) onLine?.(line)
    })
  }
  return child
}
const stop = () => children.forEach((c) => c.kill('SIGTERM'))
process.on('exit', stop)
process.on('SIGINT', () => process.exit(1))

if (!process.env.SKIP_BUILD) {
  const built = spawnSync('npx', ['next', 'build'], { stdio: 'inherit' })
  if (built.status !== 0) process.exit(built.status ?? 1)
}

let condition = 'start'
const misses = []
let ready = false
run('npx', ['next', 'start', '-p', '3210'], (line) => {
  if (line.includes('Ready')) ready = true
  if (line.includes('Unexpected cache miss')) misses.push({ condition, route: /Route "([^"]+)"/.exec(line)?.[1] ?? '?', line })
  else if (process.env.VERBOSE) console.log('  server:', line.slice(0, 220))
})
while (!ready) await sleep(200)

const browser = await chromium.launch()
const page = await (await browser.newContext()).newPage()
const rows = []
const visit = async (name, first) => {
  condition = name
  const statuses = []
  for (let i = 0; i < LOADS; i++) {
    const response = await page.goto(APP + (i === 0 ? first : '/story'), { timeout: 60000 })
    statuses.push(response?.status())
    await sleep(1500) // let the nav's link prefetch
  }
  await sleep(1500)
  const mine = misses.filter((m) => m.condition === name)
  const routes = {}
  for (const m of mine) routes[m.route] = (routes[m.route] ?? 0) + 1
  rows.push({ condition: name, loads: LOADS, statuses: [...new Set(statuses)].join(','), warnings: mine.length, routes: JSON.stringify(routes) })
}
await visit('Draft Mode off', '/story')
await visit('Draft Mode on', '/api/draft')
await visit('Draft Mode off again', '/api/draft?off=1')
await browser.close()

console.table(rows)
if (misses[0]) console.log(misses[0].line)
stop()
process.exit(misses.some((m) => m.condition === 'Draft Mode on') ? 0 : 1)
