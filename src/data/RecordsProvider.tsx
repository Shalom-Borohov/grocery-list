import { useLiveQuery } from 'dexie-react-hooks'
import { type ReactNode, useMemo } from 'react'
import { readEntries, readItems, readSets, readShops, readTrips, RecordsContext } from './recordsContext'

export function RecordsProvider({ children }: { children: ReactNode }) {
  const items = useLiveQuery(readItems)
  const entries = useLiveQuery(readEntries)
  const trips = useLiveQuery(readTrips)
  const sets = useLiveQuery(readSets)
  const shops = useLiveQuery(readShops)

  const records = useMemo(
    () => (items && entries && trips && sets && shops ? { items, entries, trips, sets, shops } : undefined),
    [items, entries, trips, sets, shops],
  )

  return <RecordsContext value={records}>{children}</RecordsContext>
}
