import Link from 'next/link'

export default function Home() {
  return (
    <main>
      <h1>Home</h1>
      <ul>
        <li><Link href="/streamed/one">Streamed, known id</Link></li>
        <li><Link href="/streamed/missing">Streamed, unknown id</Link></li>
        <li><Link href="/blocking/missing">Blocking, unknown id</Link></li>
      </ul>
    </main>
  )
}
