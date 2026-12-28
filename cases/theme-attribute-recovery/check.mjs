import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { setTimeout as delay } from 'node:timers/promises'
import { chromium } from 'playwright'

const require = createRequire(import.meta.url)
const strict = process.env.CHECK_STRICT_MODE !== 'false'
const url = 'http://127.0.0.1:3100'
const layoutPath = new URL('./app/layout.js', import.meta.url)
const originalLayout = await readFile(layoutPath, 'utf8')
const server = spawn(process.execPath, [
  require.resolve('next/dist/bin/next'),
  'dev',
  '--turbopack',
  '--hostname',
  '127.0.0.1',
  '--port',
  '3100',
], { stdio: 'inherit', env: { ...process.env, FORCE_COLOR: '0' } })
const evidence = {
  next: require('next/package.json').version,
  react: require('react/package.json').version,
  strict,
  cases: [],
}
let browser

try {
  for (let attempt = 0; ; attempt++) {
    if (server.exitCode !== null) throw new Error('Next.js exited before it was ready')
    const response = await fetch(url, { signal: AbortSignal.timeout(20_000) }).catch(() => null)
    if (response?.ok) break
    if (attempt >= 30) throw new Error('Next.js did not become ready')
    await delay(1000)
  }

  browser = await chromium.launch()
  evidence.chromium = browser.version()

  for (const [name, forceMismatch, restoreTheme] of [
    ['normal', false, false],
    ['root recovery', true, false],
    ['root recovery with layout effect', true, true],
  ]) {
    const page = await browser.newPage()
    const hydrationMessages = []
    const isHydrationError = /hydration failed|hydrated but|didn't match|server rendered HTML/i
    const recordHydrationMessage = (message) => {
      if (isHydrationError.test(message)) hydrationMessages.push(message.split('\n')[0])
    }
    page.on('pageerror', (error) => recordHydrationMessage(error.message))
    page.on('console', (message) => recordHydrationMessage(message.text()))
    await page.addInitScript(({ forceMismatch, restoreTheme }) => {
      localStorage.setItem('theme', 'dark')
      window.forceMismatch = forceMismatch
      window.restoreTheme = restoreTheme
      window.themeTrace = { scriptRuns: 0, mutations: [], layout: [], effects: [] }
      new MutationObserver((records) => {
        const changes = records.filter((record) => record.target === document.documentElement)
        changes.forEach((record, index) => {
          window.themeTrace.mutations.push([
            record.oldValue,
            changes[index + 1]
              ? changes[index + 1].oldValue
              : record.target.getAttribute('data-theme'),
          ])
        })
      }).observe(document, {
        subtree: true,
        attributes: true,
        attributeOldValue: true,
        attributeFilter: ['data-theme'],
      })
    }, { forceMismatch, restoreTheme })

    await page.goto(url)
    await page.waitForFunction(
      ({ forceMismatch, minimumSetups }) =>
        document.querySelector('#hydration-probe')?.textContent === (forceMismatch ? 'client' : 'server') &&
        window.themeTrace.effects.filter(([phase]) => phase === 'setup').length >= minimumSetups,
      { forceMismatch, minimumSetups: strict ? 2 : 1 }
    )
    const snapshot = await page.evaluate(() => ({
      theme: document.documentElement.getAttribute('data-theme'),
      ...window.themeTrace,
    }))
    const result = { name, ...snapshot, hydrationMessages: [...hydrationMessages] }
    evidence.cases.push(result)

    assert.equal(snapshot.scriptRuns, 1, name)
    assert.deepEqual(snapshot.mutations[0], ['light', 'dark'], name)
    if (!forceMismatch) {
      assert.equal(hydrationMessages.length, 0, name)
      assert.equal(snapshot.theme, 'dark', name)
      assert.deepEqual(snapshot.mutations, [['light', 'dark']], name)
      assert.deepEqual(snapshot.effects.map(([phase]) => phase), strict
        ? ['setup', 'cleanup', 'setup']
        : ['setup'])
      await page.getByRole('button', { name: 'Count: 0' }).click()
      await page.getByRole('button', { name: 'Count: 1' }).waitFor()
      await page.evaluate(() => { window.beforeRefresh = true })
      await writeFile(layoutPath, originalLayout.replace('Before edit', 'After edit'))
      await page.waitForFunction(() => document.querySelector('#revision')?.textContent === 'After edit')
      result.refresh = await page.evaluate(() => ({
        retainedDocument: window.beforeRefresh === true,
        count: document.querySelector('button')?.textContent,
        theme: document.documentElement.getAttribute('data-theme'),
        scriptRuns: window.themeTrace.scriptRuns,
        mutations: window.themeTrace.mutations,
      }))
      await writeFile(layoutPath, originalLayout)
    } else {
      assert.ok(hydrationMessages.length > 0, name)
      if (restoreTheme) assert.equal(snapshot.theme, 'dark', name)
    }

    await page.close()
  }
} finally {
  await writeFile('evidence.json', JSON.stringify(evidence, null, 2) + '\n')
  console.log(JSON.stringify(evidence))
  await writeFile(layoutPath, originalLayout)
  await browser?.close()
  server.kill()
}
