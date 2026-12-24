'use client'

import { startTransition, useState } from 'react'
import { useRouter } from 'next/navigation'
import { visit } from './actions'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function shown(id: number) {
  while (!document.querySelector(`#item-${id}`)?.checkVisibility()) await sleep(50)
  await sleep(300)
}

export function Controls() {
  const router = useRouter()
  const [status, setStatus] = useState('ready')

  // Everything after the first await runs outside the click event. React stops
  // tracking the suspended component when an update comes directly from a click.
  async function run() {
    document.cookie = 'slow=; path=/; max-age=0'
    await sleep(100)

    // 1. Visit five items, so item 1 is no longer kept mounted.
    for (const id of [1, 2, 3, 4, 5]) {
      router.push(`/item/${id}`)
      await shown(id)
    }

    // 2. Go back to item 1. Its response is held, so its segment suspends.
    document.cookie = 'slow=1; path=/'
    router.push('/item/1')
    await sleep(1000)

    // 3. The action's response includes item 1 and arrives first.
    startTransition(() => visit())
    await shown(1)
    setStatus('done')
  }

  return (
    <nav>
      <button id="run" onClick={run}>Run the sequence</button> <span id="status">{status}</span>
    </nav>
  )
}
