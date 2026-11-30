import { fireEvent, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addToList } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { expectElementsInOrder } from '../helpers/ionic'
import { listedItemNames, renderPicker } from '../helpers/picker'
import { CREATED_AT } from '../helpers/records'
import { seedItem, seedSet } from '../helpers/seed'

const laterSection = () => {
  const sectionElement = screen.getByRole('heading', { name: 'בהמשך' }).closest('section')

  if (!sectionElement) {
    throw new Error('no בהמשך section')
  }

  return sectionElement
}

describe('בהמשך in the add picker', () => {
  beforeEach(resetDb)

  it('offers the items to buy later before the sets, without what was listed when it opened', async () => {
    const pillow = await seedItem('כרית', { laterAt: CREATED_AT + 1 })
    const grill = await seedItem('מנגל', { laterAt: CREATED_AT + 2 })

    await seedItem('מכונת קפה', { laterAt: CREATED_AT + 3 })
    await seedSet('שבת', [pillow], CREATED_AT)
    await addToList(grill, CREATED_AT)

    renderPicker()

    await screen.findByRole('heading', { name: 'בהמשך' })
    expect(within(laterSection()).getAllByRole('button').map((row) => row.querySelector('.label-row-name')?.textContent)).toEqual([
      'מכונת קפה',
      'כרית',
    ])
    expectElementsInOrder([
      screen.getByRole('heading', { name: 'בהמשך' }),
      screen.getByRole('button', { name: /^שבת/ }),
      screen.getByRole('heading', { name: 'כל המצרכים' }),
    ])
  })

  it('adds an item with a tap, keeps its row in place, and leaves it marked when taken back off', async () => {
    await seedItem('כרית', { laterAt: CREATED_AT })

    renderPicker()

    await screen.findByRole('heading', { name: 'בהמשך' })
    fireEvent.click(within(laterSection()).getByRole('button', { name: 'כרית', pressed: false }))

    expect(await within(laterSection()).findByRole('button', { name: 'כרית', pressed: true })).toBeInTheDocument()
    expect(await listedItemNames()).toEqual(['כרית'])

    fireEvent.click(within(laterSection()).getByRole('button', { name: 'כרית', pressed: true }))

    await within(laterSection()).findByRole('button', { name: 'כרית', pressed: false })
    expect(await listedItemNames()).toEqual([])
    expect((await allRecords()).items[0].laterAt).toBe(CREATED_AT)
  })
})
