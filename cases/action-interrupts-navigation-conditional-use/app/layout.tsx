import { Controls } from './controls'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Controls />
        <main>{children}</main>
      </body>
    </html>
  )
}
