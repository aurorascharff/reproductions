import Link from 'next/link'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <nav>
          <Link href="/teams" prefetch={true}>Teams</Link> <Link href="/story">Story</Link>
        </nav>
        <main>{children}</main>
      </body>
    </html>
  )
}
