import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'

// Local reproduction only: no authorization. ?off=1 turns Draft Mode off.
export async function GET(request: Request) {
  const draft = await draftMode()
  if (new URL(request.url).searchParams.has('off')) draft.disable()
  else draft.enable()
  redirect('/story')
}
