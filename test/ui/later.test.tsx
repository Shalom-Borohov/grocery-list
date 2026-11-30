import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addToList, toggleTaken } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { expectElementsInOrder } from '../helpers/ionic'
import { toastMessages } from '../helpers/overlays'
import { currentPath, renderAt } from '../helpers/renderAt'
import { CREATED_AT } from '../helpers/records'
import { seedItem, seedSet } from '../helpers/seed'

const laterRows = async () => {
  const list = await screen.findByRole('list', { name: 'בהמשך' })

  return within(list).getAllByRole('listitem')
}

describe('items to buy later', () => {
  beforeEach(resetDb)

  it('lists the items to buy later above the sets, the last marked first, leaving out what is on the list', async () => {
    const pillow = await seedItem('כרית', { laterAt: CREATED_AT + 1 })
    const grill = await seedItem('מנגל', { laterAt: CREATED_AT + 3 })

    await seedItem('מכונת קפה', { laterAt: CREATED_AT + 2 })
    await seedItem('חלב')
    await seedSet('שבת', [pillow], CREATED_AT)
    await addToList(grill, CREATED_AT)

    renderAt('/tabs/items')

    expect((await laterRows()).map((row) => row.querySelector('.label-row-name')?.textContent)).toEqual([
      'מכונת קפה',
      'כרית',
    ])
    expectElementsInOrder([
      screen.getByRole('heading', { name: 'בהמשך' }),
      screen.getByRole('heading', { name: 'ערכות' }),
      screen.getByRole('heading', { name: 'כל המצרכים' }),
    ])
  })

  it('opens the item page from a row', async () => {
    const pillow = await seedItem('כרית', { laterAt: CREATED_AT })

    renderAt('/tabs/items')

    fireEvent.click(within((await laterRows())[0]).getByText('כרית'))

    await waitFor(() => expect(currentPath()).toBe(`/tabs/items/item/${pillow}`))
  })

  it('marks an item from its page, shows the button pressed, and unmarks it with a second tap', async () => {
    const pillow = await seedItem('כרית')

    renderAt(`/tabs/items/item/${pillow}`)

    const later = await screen.findByRole('button', { name: 'לקנות בהמשך' })

    expect(later).toHaveAttribute('aria-pressed', 'false')

    fireEvent.click(later)

    await waitFor(() => expect(later).toHaveAttribute('aria-pressed', 'true'))
    expect((await allRecords()).items[0].laterAt).toEqual(expect.any(Number))

    fireEvent.click(later)

    await waitFor(() => expect(later).toHaveAttribute('aria-pressed', 'false'))
    expect((await allRecords()).items[0].laterAt).toBeUndefined()
  })

  it('offers no בהמשך on the page of an item already on the list', async () => {
    const pillow = await seedItem('כרית', { laterAt: CREATED_AT })

    await addToList(pillow, CREATED_AT)

    renderAt(`/tabs/items/item/${pillow}`)

    await screen.findByText('כבר ברשימה')
    expect(screen.queryByRole('button', { name: 'לקנות בהמשך' })).not.toBeInTheDocument()
  })

  it('moves a row off the list to בהמשך from its sheet', async () => {
    const pillow = await seedItem('כרית')

    await addToList(pillow, CREATED_AT)

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: כרית' }))
    fireEvent.click(await screen.findByRole('button', { name: 'לקנות בהמשך' }))

    await waitFor(() => expect(toastMessages()).toContain('נשמר לבהמשך'))

    const { entries, items } = await allRecords()

    expect(entries).toEqual([])
    expect(items[0].laterAt).toEqual(expect.any(Number))
  })

  it('offers no בהמשך on the sheet of a taken row', async () => {
    await toggleTaken(await addToList(await seedItem('כרית'), CREATED_AT), CREATED_AT)

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: כרית' }))

    await screen.findByRole('button', { name: 'הסרה מהרשימה' })
    expect(screen.queryByRole('button', { name: 'לקנות בהמשך' })).not.toBeInTheDocument()
  })

  it('shows no בהמשך when nothing is marked', async () => {
    await seedItem('חלב')

    renderAt('/tabs/items')

    await screen.findByRole('list', { name: 'כל המצרכים' })
    expect(screen.queryByRole('heading', { name: 'בהמשך' })).not.toBeInTheDocument()
  })
})
