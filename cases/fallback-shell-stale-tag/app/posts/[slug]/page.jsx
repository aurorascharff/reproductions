import { cacheLife, cacheTag } from 'next/cache'
import { PHASE_PRODUCTION_BUILD } from 'next/constants'
import { Suspense } from 'react'

export function generateStaticParams() {
  return [{ slug: 'first' }, { slug: 'second' }]
}

async function getValue(slug) {
  'use cache'
  cacheLife('max')
  cacheTag(`post:${slug}`)
  return crypto.randomUUID()
}

async function Post({ slug }) {
  // This marker tracks the render, independently of the cached value.
  const phase =
    process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD ? 'build' : 'runtime'
  return (
    <p id="value" data-phase={phase}>
      {await getValue(slug)}
    </p>
  )
}

export default function Page({ params }) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      {params.then(({ slug }) => (
        <Post slug={slug} />
      ))}
    </Suspense>
  )
}
