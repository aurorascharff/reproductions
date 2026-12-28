import { revalidateTag } from 'next/cache'

export async function POST(request) {
  const slug = request.nextUrl.searchParams.get('slug')
  if (slug !== 'first' && slug !== 'second') {
    return new Response('Unknown slug', { status: 400 })
  }
  revalidateTag(`post:${slug}`, { expire: 0 })
  return Response.json({ revalidated: slug })
}
