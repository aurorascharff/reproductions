'use client'

import { useState } from 'react'

async function readPost(slug) {
  const res = await fetch(`/posts/${slug}`, { cache: 'no-store' })
  const html = new DOMParser().parseFromString(await res.text(), 'text/html')
  const post = html.getElementById('value')
  if (!res.ok || !post?.textContent) throw new Error(`Could not read /posts/${slug}`)
  return { value: post.textContent, phase: post.dataset.phase }
}

async function check(slug) {
  const before = await readPost(slug)
  const res = await fetch(`/revalidate?slug=${slug}`, { method: 'POST' })
  if (!res.ok) throw new Error(`Could not expire post:${slug}`)
  const after = await readPost(slug)
  const next = await readPost(slug)
  return { slug, before, after, next }
}

function Value({ post }) {
  return (
    <td>
      <code title={post.value}>{post.value.slice(0, 8)}</code>
      <small>{post.phase}</small>
    </td>
  )
}

export default function Page() {
  const [rows, setRows] = useState([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function run() {
    setBusy(true)
    setError('')
    try {
      setRows([await check('first'), await check('second')])
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <main>
      <small>Next.js 16.5.3 · Cache Components</small>
      <h1>Does the old value survive?</h1>
      <p>
        Each post has its own cached ID. After <code>revalidateTag</code> with{' '}
        <code>{'{ expire: 0 }'}</code>, the very next request should get a new ID.
      </p>
      <button onClick={run} disabled={busy || rows.length > 0}>
        {busy ? 'Checking…' : rows.length ? 'Comparison complete' : 'Run comparison'}
      </button>
      {error && <p role="alert">{error}</p>}
      {rows.length > 0 && (
        <>
          <div>
            <table>
              <thead>
                <tr>
                  <th>Route</th><th>Before</th><th>First request</th>
                  <th>Second request</th><th>First result</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ slug, before, after, next }) => {
                  const stale = before.value === after.value
                  return (
                    <tr key={slug}>
                      <th><code>/posts/{slug}</code></th>
                      <Value post={before} />
                      <Value post={after} />
                      <Value post={next} />
                      <td className={stale ? 'stale' : 'fresh'}>{stale ? 'Stale' : 'Fresh'}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p>
            Compare the first two IDs in each row. A runtime render with the
            build ID means the server rendered again but reused the old value.
          </p>
          <small>To reset the build values, stop the server and run <code>npm run build && npm start</code>.</small>
        </>
      )}
    </main>
  )
}
