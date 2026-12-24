import { NextResponse, type NextRequest } from 'next/server'

// Stands in for a slow page: holds the navigation back to item 1 for three
// seconds. The server action is a POST, so its response is not held.
export async function proxy(request: NextRequest) {
  if (request.method === 'GET' && request.cookies.has('slow')) {
    await new Promise((resolve) => setTimeout(resolve, 3000))
  }
  return NextResponse.next()
}

export const config = { matcher: '/item/1' }
