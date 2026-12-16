import { notFound } from 'next/navigation'

export function generateStaticParams() {
  return [{ id: 'one' }]
}

// Control: notFound() is called with no <Suspense> above it.
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (id !== 'one') notFound()
  return <h1>Item {id}</h1>
}
