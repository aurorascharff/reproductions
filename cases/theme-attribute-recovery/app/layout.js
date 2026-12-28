import { Probe } from './probe'

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.themeTrace.scriptRuns++; document.documentElement.setAttribute("data-theme", localStorage.getItem("theme"))',
          }}
        />
      </head>
      <body>
        <p id="revision">Before edit</p>
        <Probe />
        {children}
      </body>
    </html>
  )
}
