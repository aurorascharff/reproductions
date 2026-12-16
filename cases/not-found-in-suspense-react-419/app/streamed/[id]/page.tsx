import { notFound } from 'next/navigation'
import { Suspense } from 'react'

export function generateStaticParams() {
  return [{ id: 'one' }]
}

// notFound() is called under <Suspense>, after the shell has been sent.
async function Item({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (id !== 'one') notFound()
  return <h1>Item {id}</h1>
}

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p>Loading</p>}>
      <Item params={params} />
    </Suspense>
  )
}
