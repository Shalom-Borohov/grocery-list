import { describe, expect, it } from 'vitest'
import { laterItems } from '../../src/domain/laterItems'
import { item } from '../helpers/records'

describe('items to buy later', () => {
  it('lists the marked items that are not on the list, the last marked first', () => {
    const items = [
      item({ id: 'coffee-machine', name: 'מכונת קפה', laterAt: 1 }),
      item({ id: 'milk', name: 'חלב' }),
      item({ id: 'pillow', name: 'כרית', laterAt: 3 }),
      item({ id: 'grill', name: 'מנגל', laterAt: 2 }),
    ]

    expect(laterItems(items, new Set(['grill'])).map(({ name }) => name)).toEqual(['כרית', 'מכונת קפה'])
  })
})
