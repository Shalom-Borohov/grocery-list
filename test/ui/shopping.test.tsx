import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { createItem, updateItem } from '../../src/data/itemsRepo'
import { addToList, toggleMissing, toggleTaken, updateEntry } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { PAST_DOUBLE_TAP_MS, pause, SETTLED_WITHIN_MS, SHORT_OF_SETTLE_MS, SLOW_TEST_MS } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { ionElement, swipeOption } from '../helpers/ionic'
import { amount, line, measuredPackOf, packOf, trip } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'

const NOW = 1_700_000_000_000



const rowBody = (name: string) => screen.getByRole('button', { name })

const ring = (name: string) => screen.getByRole('button', { name: `נלקח: ${name}` })

const rowNames = () =>
  Array.from(document.querySelectorAll('.label-list .label-row-name'), (element) => element.textContent)

async function entryOf(itemId: string) {
  const found = (await allRecords()).entries.find((entry) => entry.itemId === itemId)

  if (!found) {
    throw new Error(`no entry for ${itemId}`)
  }

  return found
}

async function shopWith(names: string[]) {
  const itemIds: string[] = []

  for (const [index, name] of names.entries()) {
    const itemId = await createItem(name, NOW)

    await addToList(itemId, NOW + index)
    itemIds.push(itemId)
  }

  return itemIds
}

describe('shopping from the list', () => {
  beforeEach(resetDb)

  it('shows how many items are left as the big number, with what is in the cart and what was missing', async () => {
    const [milk, eggs] = await shopWith(['חלב', 'ביצים', 'קפה'])

    await toggleTaken((await entryOf(milk)).id, NOW)
    await toggleMissing((await entryOf(eggs)).id)

    renderAt('/tabs/list')

    expect(await screen.findByRole('heading', { name: 'נשארו 1' })).toBeInTheDocument()
    expect(screen.getByText('1 בעגלה · 1 לא היה')).toBeVisible()
    expect(screen.getByRole('button', { name: 'סיום' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'הוספה' })).toBeVisible()
    expect(rowBody('ביצים')).toHaveAccessibleDescription('לא היה')
  })

  it('leaves out a zero part of the count line', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים'])

    await toggleTaken((await entryOf(milk)).id, NOW)

    renderAt('/tabs/list')

    expect(await screen.findByText('1 בעגלה')).toBeVisible()
  })

  it('takes an item with one tap on its ring: it is struck and ticked in place, the count drops, and it sinks once the list settles', async () => {
    await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))

    await screen.findByRole('heading', { name: 'נשארו 2' })
    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
    expect(ring('חלב')).toHaveAttribute('aria-pressed', 'true')
    expect(ring('חלב').closest('.label-row')).toHaveClass('is-taken')
    expect(ring('חלב').querySelector('.tick-ring')).toHaveClass('is-ticked')
    expect(screen.getByText('1 בעגלה')).toBeVisible()

    await waitFor(() => expect(rowNames()).toEqual(['ביצים', 'קפה', 'חלב']), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('takes an item back with a later second tap, and nothing moved', async () => {
    await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    await pause(PAST_DOUBLE_TAP_MS)
    fireEvent.click(ring('חלב'))

    expect(await screen.findByRole('heading', { name: 'רשימה' })).toBeInTheDocument()
    expect(ring('חלב')).toHaveAttribute('aria-pressed', 'false')
    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
  }, SLOW_TEST_MS)

  it('counts a double tap on a ring as one tap', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))
    fireEvent.click(ring('חלב'))

    await screen.findByRole('heading', { name: 'נשארו 2' })
    await pause(PAST_DOUBLE_TAP_MS)
    expect((await entryOf(milk)).state).toBe('taken')
  }, SLOW_TEST_MS)

  it('holds the order until the list has been still since the last tick', async () => {
    await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    await pause(SHORT_OF_SETTLE_MS)
    fireEvent.click(ring('ביצים'))
    await screen.findByRole('heading', { name: 'נשארו 1' })
    await pause(SHORT_OF_SETTLE_MS)

    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
    await waitFor(() => expect(rowNames()).toEqual(['קפה', 'חלב', 'ביצים']), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('waits longer while a finger is on the list', async () => {
    await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    await pause(SHORT_OF_SETTLE_MS)
    fireEvent.touchStart(rowBody('קפה'))
    await pause(SHORT_OF_SETTLE_MS)

    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
    await waitFor(() => expect(rowNames()).toEqual(['ביצים', 'קפה', 'חלב']), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('waits longer while the list scrolls', async () => {
    await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')

    fireEvent.click(ring('חלב'))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    await pause(SHORT_OF_SETTLE_MS)
    fireEvent(await ionElement('ion-content'), new CustomEvent('ionScroll'))
    await pause(SHORT_OF_SETTLE_MS)

    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
    await waitFor(() => expect(rowNames()).toEqual(['ביצים', 'קפה', 'חלב']), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('holds the order after "לא היה" from a swipe too', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים', 'קפה'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')
    fireEvent.click(swipeOption('חלב', 'לא היה'))

    await waitFor(async () => expect((await entryOf(milk)).state).toBe('missing'))
    await screen.findByRole('heading', { name: 'נשארו 2' })
    expect(rowNames()).toEqual(['חלב', 'ביצים', 'קפה'])
    await waitFor(() => expect(rowNames()).toEqual(['ביצים', 'קפה', 'חלב']), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('takes an item the shop did not have with one tap on its ring, and a second tap marks it "לא היה" again', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים'])

    await toggleMissing((await entryOf(milk)).id)

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'נלקח: חלב' }))

    await waitFor(() => expect(ring('חלב')).toHaveAttribute('aria-pressed', 'true'))
    expect((await entryOf(milk)).state).toBe('taken')

    await pause(PAST_DOUBLE_TAP_MS)
    fireEvent.click(ring('חלב'))

    await waitFor(() => expect(ring('חלב')).toHaveAttribute('aria-pressed', 'false'))
    expect((await entryOf(milk)).state).toBe('missing')
    expect(rowBody('חלב')).toHaveAccessibleDescription('לא היה')
    expect(screen.getByRole('button', { name: 'סיום' })).toBeVisible()
  }, SLOW_TEST_MS)

  it('changes the amount and marks the item missing from the sheet the amount column opens', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים'])

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: חלב' }))
    fireEvent.click(await screen.findByRole('button', { name: 'יותר' }))

    await waitFor(async () => expect((await entryOf(milk)).amount).toEqual(amount(2)))

    fireEvent.click(screen.getByRole('button', { name: 'לא היה' }))

    await waitFor(async () => expect((await entryOf(milk)).state).toBe('missing'))
    expect(await screen.findByRole('button', { name: 'היה בכל זאת' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'נשארו 1' })).toBeInTheDocument()
  })

  it('makes the amount a pack from the sheet and sets how many are in it, between 2 and 99', async () => {
    const [soap] = await shopWith(['סבון מוצק'])

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: סבון מוצק' }))
    expect(await screen.findByRole('button', { name: 'אריזה', pressed: false })).toBeVisible()
    expect(screen.queryByRole('group', { name: 'כמה באריזה' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'אריזה' }))

    await waitFor(async () => expect((await entryOf(soap)).amount).toEqual(packOf(1, 2)))

    const packSizeGroup = await screen.findByRole('group', { name: 'כמה באריזה' })

    expect(within(packSizeGroup).getByRole('button', { name: 'פחות באריזה' })).toBeDisabled()
    fireEvent.click(within(packSizeGroup).getByRole('button', { name: 'יותר באריזה' }))

    await waitFor(async () => expect((await entryOf(soap)).amount).toEqual(packOf(1, 3)))
    expect(await within(packSizeGroup).findByText('3')).toBeVisible()

    await updateEntry((await entryOf(soap)).id, { amount: packOf(1, 99) })
    await waitFor(() => expect(within(packSizeGroup).getByRole('button', { name: 'יותר באריזה' })).toBeDisabled())

    fireEvent.click(within(screen.getByRole('group', { name: 'יחידה' })).getByRole('button', { name: 'ק״ג' }))

    await waitFor(async () => expect((await entryOf(soap)).amount).toEqual(amount(1, 'kilogram')))
    await waitFor(() => expect(screen.queryByRole('group', { name: 'כמה באריזה' })).not.toBeInTheDocument())
  })

  it('makes 2 packs of 500 גרם from the sheet, measuring the pack in its own unit', async () => {
    const [pasta] = await shopWith(['פסטה'])

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: פסטה' }))
    fireEvent.click(within(await screen.findByRole('group', { name: 'יחידה' })).getByRole('button', { name: 'אריזה' }))

    const packUnits = await screen.findByRole('group', { name: 'יחידה באריזה' })

    expect(within(packUnits).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'יח׳ באריזה',
      'ק״ג באריזה',
      'גרם באריזה',
      'ליטר באריזה',
      'מ״ל באריזה',
    ])
    expect(screen.getAllByRole('button', { name: 'ק״ג' })).toHaveLength(1)
    expect(within(packUnits).getByRole('button', { name: 'יח׳ באריזה' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(within(packUnits).getByRole('button', { name: 'גרם באריזה' }))
    await waitFor(async () => expect((await entryOf(pasta)).amount).toEqual(measuredPackOf(1, 100, 'gram')))
    expect(await within(packUnits).findByRole('button', { name: 'גרם באריזה', pressed: true })).toBeVisible()

    const packSizeGroup = screen.getByRole('group', { name: 'כמה באריזה' })

    fireEvent.click(within(packSizeGroup).getByRole('button', { name: 'יותר באריזה' }))
    await waitFor(async () => expect((await entryOf(pasta)).amount).toEqual(measuredPackOf(1, 200, 'gram')))
    expect(await within(packSizeGroup).findByDisplayValue('200')).toBeVisible()
    fireEvent.click(screen.getByRole('button', { name: 'יותר' }))

    await waitFor(async () => expect((await entryOf(pasta)).amount).toEqual(measuredPackOf(2, 200, 'gram')))
    await waitFor(() => expect(screen.getByRole('textbox', { name: 'כמות' })).toHaveValue('2'))

    fireEvent.click(within(packUnits).getByRole('button', { name: 'יח׳ באריזה' }))

    await waitFor(async () => expect((await entryOf(pasta)).amount).toEqual(packOf(2, 2)))
  })

  it('offers מ״ל after ליטר in the unit switch', async () => {
    const [oil] = await shopWith(['שמן זית'])

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: שמן זית' }))

    const units = await screen.findByRole('group', { name: 'יחידה' })

    expect(within(units).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'יח׳',
      'אריזה',
      'ק״ג',
      'גרם',
      'ליטר',
      'מ״ל',
    ])

    fireEvent.click(within(units).getByRole('button', { name: 'מ״ל' }))

    await waitFor(async () => expect((await entryOf(oil)).amount).toEqual(amount(100, 'milliliter')))
  })

  it('offers the last recorded price as a hint and saves only a typed price', async () => {
    const [milk] = await shopWith(['חלב'])

    await db.trips.add(trip({ id: 'last', finishedAt: NOW - 1, lines: [line({ itemId: milk, name: 'חלב', price: 6.9 })] }))
    await updateItem(milk, { note: 'רק 3%' })

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: חלב' }))

    const priceInput = await screen.findByRole('textbox', { name: 'מחיר' })

    expect(priceInput).toHaveValue('')
    expect(priceInput).toHaveAttribute('placeholder', '6.90')
    expect((await entryOf(milk)).price).toBeUndefined()

    fireEvent.change(priceInput, { target: { value: '7.5' } })

    await waitFor(async () => expect((await entryOf(milk)).price).toBe(7.5))
  })

  it('shows the price typed on a row under its name, before its verdict, but not on a row the shop did not have', async () => {
    const [milk, eggs, bread] = await shopWith(['חלב', 'ביצים', 'לחם', 'קפה'])

    await updateItem(milk, { verdict: 'again' })
    await updateEntry((await entryOf(milk)).id, { price: 9.9 })
    await updateEntry((await entryOf(eggs)).id, { price: 15 })
    await toggleTaken((await entryOf(eggs)).id, NOW)
    await updateEntry((await entryOf(bread)).id, { price: 7 })
    await toggleMissing((await entryOf(bread)).id)

    renderAt('/tabs/list')

    expect(await screen.findByRole('button', { name: 'חלב' })).toHaveAccessibleDescription('₪9.90 · לקנות שוב')
    expect(rowBody('ביצים')).toHaveAccessibleDescription('₪15')
    expect(rowBody('לחם')).toHaveAccessibleDescription('לא היה')
    expect(rowBody('קפה')).toHaveAccessibleDescription('')
  })

  it('confirms last time\'s price with one tap', async () => {
    const [milk] = await shopWith(['חלב'])

    await db.trips.add(trip({ id: 'last', finishedAt: NOW - 1, lines: [line({ itemId: milk, name: 'חלב', price: 6.9 })] }))

    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'כמות ומחיר: חלב' }))
    fireEvent.click(await screen.findByRole('button', { name: 'כמו בפעם שעברה: ₪6.90' }))

    await waitFor(async () => expect((await entryOf(milk)).price).toBe(6.9))
    expect(screen.getByRole('textbox', { name: 'מחיר' })).toHaveValue('6.90')
    expect(screen.queryByRole('button', { name: 'כמו בפעם שעברה: ₪6.90' })).not.toBeInTheDocument()
  })

  it('marks a waiting item missing from its swipe option, and puts it back the same way', async () => {
    const [milk] = await shopWith(['חלב', 'ביצים'])

    renderAt('/tabs/list')
    await screen.findByText('חלב')
    fireEvent.click(swipeOption('חלב', 'לא היה'))

    await waitFor(async () => expect((await entryOf(milk)).state).toBe('missing'))
    fireEvent.click(await waitFor(() => swipeOption('חלב', 'היה בכל זאת')))

    await waitFor(async () => expect((await entryOf(milk)).state).toBe('waiting'))
  })

  it('offers no swipe on a taken item', async () => {
    const [milk] = await shopWith(['חלב'])

    await toggleTaken((await entryOf(milk)).id, NOW)

    renderAt('/tabs/list')
    await screen.findByRole('heading', { name: 'נשארו 0' })

    expect(screen.getByText('חלב').closest('ion-item-sliding')?.querySelector('ion-item-option')).toBeNull()
  })
})
