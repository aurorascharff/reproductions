'use server'

import { cookies } from 'next/headers'

// Setting a cookie makes the action's response include the current page.
export async function visit() {
  const cookieStore = await cookies()
  cookieStore.set('visited', String(Date.now()))
}
