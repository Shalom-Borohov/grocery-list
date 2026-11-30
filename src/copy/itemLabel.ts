import type { Item } from '../domain/types'
import { joinParts } from './joinParts'

export const itemLabel = ({ name, size }: Pick<Item, 'name' | 'size'>) => joinParts([name, size])
