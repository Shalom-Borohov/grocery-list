import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { createItem, updateItem } from '../../src/data/itemsRepo'
import { addToList, toggleTaken } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { renderAt } from '../helpers/renderAt'

const NOW = 1_700_000_000_000

const listInPlace = async (name: string, place?: string) => addToList(await createItem(name, NOW, place), NOW)

const placeChips = () => screen.findByRole('group', { name: 'מקום' })

const rowNames = () =>
  Array.from(document.querySelectorAll('.label-list .label-row-name'), (element) => element.textContent)

describe('the list split by place', () => {
  beforeEach(resetDb)

  it('shows no place chips while no item has a place', async () => {
    await listInPlace('לחם')

    renderAt('/tabs/list')

    expect(await screen.findByText('לחם')).toBeVisible()
    expect(screen.queryByRole('group', { name: 'מקום' })).toBeNull()
  })

  it('shows the chosen place with the items that have no place, and counts only those', async () => {
    await listInPlace('עגבניות', 'ירקן')
    await listInPlace('חלב', 'סופר')
    await listInPlace('לחם')

    renderAt('/tabs/list')

    const chips = await placeChips()

    expect(within(chips).getAllByRole('button').map((chip) => chip.textContent)).toEqual(['הכול', 'ירקן', 'סופר'])
    expect(within(chips).getByRole('button', { name: 'הכול' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(within(chips).getByRole('button', { name: 'ירקן' }))

    expect(await screen.findByText('2 מצרכים')).toBeVisible()
    expect(screen.getByText('עגבניות')).toBeVisible()
    expect(screen.getByText('לחם')).toBeVisible()
    expect(screen.queryByText('חלב')).toBeNull()
  })

  it('counts what is taken and missing in the place shown, and "סיום" files only that place', async () => {
    const tomatoes = await listInPlace('עגבניות', 'ירקן')
    const milk = await listInPlace('חלב', 'סופר')

    await listInPlace('מלפפון', 'ירקן')
    await toggleTaken(milk, NOW + 1)

    renderAt('/tabs/list')
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'ירקן' }))

    expect(await screen.findByText('2 מצרכים')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'סיום' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'נלקח: עגבניות' }))

    expect(await screen.findByRole('heading', { name: 'נשארו 1' })).toBeInTheDocument()
    expect(screen.getByText('1 בעגלה')).toBeVisible()

    fireEvent.click(screen.getByRole('button', { name: 'סיום' }))
    fireEvent.click(await screen.findByRole('button', { name: 'שמירה' }))

    await waitFor(async () => expect((await allRecords()).trips).toHaveLength(1))

    const { trips, entries } = await allRecords()

    expect(trips[0].lines.map(({ name }) => name)).toEqual(['עגבניות'])
    expect(entries.find(({ id }) => id === milk)?.state).toBe('taken')
    expect(entries.some(({ id }) => id === tomatoes)).toBe(false)
  })

  it('settles the list at once when another place is chosen during a hold', async () => {
    await addToList(await createItem('לחם', NOW), NOW)
    await addToList(await createItem('חלב', NOW, 'סופר'), NOW + 1)
    await addToList(await createItem('גבינה', NOW, 'סופר'), NOW + 2)

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'נלקח: לחם' }))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'סופר' }))

    await waitFor(() => expect(screen.getByRole('button', { name: 'סופר' })).toHaveAttribute('aria-pressed', 'true'))
    expect(rowNames()).toEqual(['חלב', 'גבינה', 'לחם'])
  })

  it('remembers the chosen place the next time the list opens', async () => {
    await listInPlace('עגבניות', 'ירקן')
    await listInPlace('חלב', 'סופר')

    const { unmount } = renderAt('/tabs/list')

    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'סופר' }))
    await screen.findByText('מצרך אחד')
    unmount()
    renderAt('/tabs/list')

    expect(within(await placeChips()).getByRole('button', { name: 'סופר' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.queryByText('עגבניות')).toBeNull()
  })

  it('forgets a chosen place once no item has it, so it never comes back by itself', async () => {
    const tomatoes = await createItem('עגבניות', NOW, 'ירקן')

    await addToList(tomatoes, NOW)
    await listInPlace('חלב', 'סופר')

    renderAt('/tabs/list')
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'ירקן' }))
    await screen.findByText('מצרך אחד')
    await updateItem(tomatoes, { place: undefined })
    await screen.findByText('2 מצרכים')
    await updateItem(tomatoes, { place: 'ירקן' })

    await waitFor(() =>
      expect(within(screen.getByRole('group', { name: 'מקום' })).getByRole('button', { name: 'ירקן' })).toBeVisible(),
    )
    expect(screen.getByText('2 מצרכים')).toBeVisible()
    expect(within(screen.getByRole('group', { name: 'מקום' })).getByRole('button', { name: 'הכול' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('shows the whole list when the chosen place is no longer on any item', async () => {
    const tomatoes = await createItem('עגבניות', NOW, 'ירקן')

    await addToList(tomatoes, NOW)
    await listInPlace('חלב', 'סופר')

    renderAt('/tabs/list')
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'ירקן' }))
    await updateItem(tomatoes, { place: undefined })

    expect(await screen.findByText('2 מצרכים')).toBeVisible()
    expect(within(await placeChips()).getByRole('button', { name: 'הכול' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('gives a new item typed in the picker the place shown, and leaves an existing item in its own', async () => {
    await listInPlace('עגבניות', 'ירקן')
    await createItem('חלב', NOW, 'סופר')

    renderAt('/tabs/list')
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'ירקן' }))
    fireEvent.click(screen.getByRole('button', { name: 'הוספה' }))

    const searchbox = await screen.findByRole('searchbox', { name: 'חיפוש או מצרך חדש' })

    fireEvent.change(searchbox, { target: { value: 'פטרוזיליה' } })
    fireEvent.keyDown(searchbox, { key: 'Enter' })
    await waitFor(async () => expect((await allRecords()).items).toHaveLength(3))
    fireEvent.change(searchbox, { target: { value: 'חלב' } })
    fireEvent.keyDown(searchbox, { key: 'Enter' })
    await waitFor(async () => expect((await allRecords()).entries).toHaveLength(3))

    const places = (await allRecords()).items.map(({ name, place }) => [name, place]).toSorted()

    expect(places).toEqual(
      [
        ['עגבניות', 'ירקן'],
        ['חלב', 'סופר'],
        ['פטרוזיליה', 'ירקן'],
      ].toSorted(),
    )
  })

  it('says so when nothing on the list is from the place shown', async () => {
    await createItem('עגבניות', NOW, 'ירקן')
    await listInPlace('חלב', 'סופר')

    renderAt('/tabs/list')
    fireEvent.click(within(await placeChips()).getByRole('button', { name: 'ירקן' }))

    expect(await screen.findByText('אין כאן כלום ברשימה')).toBeVisible()
  })
})
