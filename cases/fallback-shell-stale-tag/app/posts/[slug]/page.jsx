import { cacheLife, cacheTag } from 'next/cache'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { titles } from '../../titles'

export function generateStaticParams() {
  return [{ slug: 'first' }, { slug: 'second' }]
}

async function getTitle(slug) {
  'use cache'
  cacheLife('max')
  cacheTag(`post:${slug}`)
  return titles.get(slug)
}

async function Post({ slug }) {
  const title = await getTitle(slug)
  if (!title) notFound()

  return (
    <article>
      <h1>{title}</h1>
      <details>
        <summary>Edit title</summary>
        <form method="post" action="/revalidate">
          <input type="hidden" name="slug" value={slug} />
          <input aria-label="Title" name="title" defaultValue={title} required />
          <button>Save</button>
        </form>
      </details>
    </article>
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
