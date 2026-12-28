'use client'

import { useEffect, useLayoutEffect, useState } from 'react'

const getTheme = () => document.documentElement.getAttribute('data-theme')

export function Probe() {
  const [count, setCount] = useState(0)
  const mismatch = typeof window !== 'undefined' && window.forceMismatch

  useLayoutEffect(() => {
    window.themeTrace.layout.push(getTheme())
    if (window.restoreTheme) {
      document.documentElement.setAttribute('data-theme', localStorage.getItem('theme'))
    }
  }, [])

  useEffect(() => {
    window.themeTrace.effects.push(['setup', getTheme()])
    return () => window.themeTrace.effects.push(['cleanup', getTheme()])
  }, [])

  return (
    <>
      <p id="hydration-probe">{mismatch ? 'client' : 'server'}</p>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
    </>
  )
}
