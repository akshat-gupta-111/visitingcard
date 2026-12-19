import initial from './team.json'
export type Person = (typeof initial)[number]
export type Snapshot = { team: Person[]; version: string; authorized: boolean }
export async function directory(payload?: object): Promise<Snapshot> {
  const response = await fetch(
    '/api/cards',
    payload
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      : { cache: 'no-store' },
  )
  if (!response.headers.get('Content-Type')?.includes('application/json'))
    throw Error('The editor needs the directory API.')
  const result = await response.json()
  if (!response.ok) throw Error(result.error || 'Could not reach the directory.')
  return result
}
