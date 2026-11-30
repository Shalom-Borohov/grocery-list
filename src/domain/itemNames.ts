import { normalizeText } from './text'
import type { Item } from './types'

const NAME_COLLATOR = new Intl.Collator('he')

export const compareNames = (first: string, second: string) => NAME_COLLATOR.compare(first, second)

const NAME_AND_SIZE_JOINER = ' '

export const nameWithSize = ({ name, size }: Pick<Item, 'name' | 'size'>) =>
  size ? [name, size].join(NAME_AND_SIZE_JOINER) : name

export const byName = (first: Item, second: Item) => compareNames(nameWithSize(first), nameWithSize(second))

export function findItemByName(items: Item[], name: string) {
  const wanted = normalizeText(name)

  return items.find((candidate) => normalizeText(nameWithSize(candidate)) === wanted)
}

export const matchesSearch = (name: string, query: string) => normalizeText(name).includes(normalizeText(query))
