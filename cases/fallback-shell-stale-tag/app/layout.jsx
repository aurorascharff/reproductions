import './style.css'

export const metadata = { title: 'Fallback shell · Tag revalidation' }

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
