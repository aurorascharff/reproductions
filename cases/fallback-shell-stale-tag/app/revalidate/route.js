import { revalidateTag } from 'next/cache'
import { titles } from '../titles'

export async function POST(request) {
  const form = await request.formData()
  const slug = form.get('slug')
  const title = form.get('title')
  if (!titles.has(slug) || typeof title !== 'string' || !title.trim()) {
    return new Response('Invalid post or title', { status: 400 })
  }

  titles.set(slug, title.trim())
  revalidateTag(`post:${slug}`, { expire: 0 })
  return new Response(null, {
    status: 303,
    headers: { Location: `/posts/${slug}` },
  })
}
