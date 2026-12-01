import { describe, expect, it } from 'vitest'
import { heldOrder, listRows } from '../../src/pages/list/listRows'
import { entry, item } from '../helpers/records'

const milk = item({ id: 'milk', name: 'חלב' })
const eggs = item({ id: 'eggs', name: 'ביצים' })
const bread = item({ id: 'bread', name: 'לחם' })
const coffee = item({ id: 'coffee', name: 'קפה' })

describe('the list order while it is held', () => {
  it('keeps the rows where they were when the hold began', () => {
    const rows = listRows(
      [milk, eggs, bread],
      [
        entry({ id: 'milk', itemId: 'milk', addedAt: 1, state: 'taken', takenAt: 5 }),
        entry({ id: 'eggs', itemId: 'eggs', addedAt: 2 }),
        entry({ id: 'bread', itemId: 'bread', addedAt: 3 }),
      ],
    )

    expect(heldOrder(rows, ['milk', 'eggs', 'bread']).map(({ entry }) => entry.id)).toEqual(['milk', 'eggs', 'bread'])
  })

  it('puts rows added during the hold after the held ones, and drops rows that are gone', () => {
    const rows = listRows(
      [milk, eggs, coffee],
      [
        entry({ id: 'coffee', itemId: 'coffee', addedAt: 0 }),
        entry({ id: 'eggs', itemId: 'eggs', addedAt: 2 }),
        entry({ id: 'milk', itemId: 'milk', addedAt: 1, state: 'taken', takenAt: 5 }),
      ],
    )

    expect(heldOrder(rows, ['milk', 'bread', 'eggs']).map(({ entry }) => entry.id)).toEqual(['milk', 'eggs', 'coffee'])
  })
})
