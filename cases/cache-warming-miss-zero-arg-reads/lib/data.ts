// A cached read that takes no arguments, so its cache key cannot change.
export async function getTeams() {
  'use cache'
  await new Promise((resolve) => setTimeout(resolve, 200))
  return { at: new Date().toISOString(), items: ['Ashby', 'Brook', 'Calder'] }
}
