import type { Item } from './types'

type LaterItem = Item & { laterAt: number }

const isMarkedForLater = (item: Item): item is LaterItem => item.laterAt !== undefined

export const laterItems = (items: Item[], listedIds: ReadonlySet<string>) =>
  items
    .filter(isMarkedForLater)
    .filter((item) => !listedIds.has(item.id))
    .toSorted((first, second) => second.laterAt - first.laterAt)
