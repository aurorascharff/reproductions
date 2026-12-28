import './style.css'

export const metadata = { title: 'Field notes' }

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <main>
          <header>
            <strong>Field notes</strong>
            <nav>
              <a href="/posts/first">Post 1</a>
              <a href="/posts/second">Post 2</a>
            </nav>
          </header>
          {children}
        </main>
      </body>
    </html>
  )
}
