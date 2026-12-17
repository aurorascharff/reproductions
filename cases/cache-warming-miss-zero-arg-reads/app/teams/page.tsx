import { getTeams } from '@/lib/data'

export default async function Teams() {
  const teams = await getTeams()
  return (
    <>
      <h1>Teams</h1>
      <p>Read at {teams.at}: {teams.items.join(', ')}</p>
    </>
  )
}
