import { fireEvent, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { createItem } from '../../src/data/itemsRepo'
import { addToList, updateEntry } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { amount, line, trip } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'

const NOW = 1_700_000_000_000

const priceInput = () => screen.getByRole('textbox', { name: 'מחיר' })

async function entryOf(itemId: string) {
  const found = (await allRecords()).entries.find((listEntry) => listEntry.itemId === itemId)

  if (!found) {
    throw new Error(`no entry for ${itemId}`)
  }

  return found
}

async function milkOnListAfterTrip() {
  const milk = await createItem('חלב', NOW)

  await db.trips.add(trip({ id: 'last', finishedAt: NOW - 1, lines: [line({ itemId: milk, name: 'חלב', price: 9.9 })] }))
  await addToList(milk, NOW)

  return milk
}

async function openRowSheet(name: string) {
  renderAt('/tabs/list')
  fireEvent.click(await screen.findByRole('button', { name }))
  await screen.findByRole('textbox', { name: 'מחיר' })
}

describe('the price change since last time, in a row\'s sheet', () => {
  beforeEach(resetDb)

  it('says how much more the typed price is than last time', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '10.90' } })

    expect(priceInput()).toHaveAccessibleDescription('+₪1 מהפעם שעברה (₪9.90)')
  })

  it('follows the price as it is typed, down as well as up', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '10.90' } })
    fireEvent.change(priceInput(), { target: { value: '9.40' } })

    expect(priceInput()).toHaveAccessibleDescription('−₪0.50 מהפעם שעברה (₪9.90)')
  })

  it('says nothing when the price is the same as last time', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '9.90' } })

    expect(priceInput()).toHaveAccessibleDescription('')
    expect(screen.queryByText(/מהפעם שעברה/)).not.toBeInTheDocument()
  })

  it('says nothing for an item with no price from an earlier trip', async () => {
    const bread = await createItem('לחם', NOW)

    await addToList(bread, NOW)

    await openRowSheet('לחם')
    fireEvent.change(priceInput(), { target: { value: '7' } })

    expect(priceInput()).toHaveAccessibleDescription('')
  })

  it('gives way to last time\'s button again when the price is cleared', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '10.90' } })
    expect(screen.queryByRole('button', { name: 'כמו בפעם שעברה: ₪9.90' })).not.toBeInTheDocument()

    fireEvent.change(priceInput(), { target: { value: '' } })

    expect(priceInput()).toHaveAccessibleDescription('')
    expect(screen.getByRole('button', { name: 'כמו בפעם שעברה: ₪9.90' })).toBeInTheDocument()
  })

  it('offers last time\'s price when the field holds only spaces', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '  ' } })

    expect(screen.getByRole('button', { name: 'כמו בפעם שעברה: ₪9.90' })).toBeInTheDocument()
  })

  it('waits quietly while agorot are on their way, and says why once the field is left', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '10' } })
    fireEvent.change(priceInput(), { target: { value: '10.' } })

    expect(priceInput()).toHaveAccessibleDescription('')
    expect(priceInput()).not.toBeInvalid()

    fireEvent.change(priceInput(), { target: { value: '10.9' } })
    expect(priceInput()).toHaveAccessibleDescription('+₪1 מהפעם שעברה (₪9.90)')

    fireEvent.change(priceInput(), { target: { value: '10.' } })
    fireEvent.blur(priceInput())

    expect(priceInput()).toBeInvalid()
    expect(priceInput()).toHaveAccessibleDescription('מחיר במספרים, עד שתי ספרות אחרי הנקודה')
  })

  it('gives way to the error while the price is not a number', async () => {
    await milkOnListAfterTrip()

    await openRowSheet('חלב')
    fireEvent.change(priceInput(), { target: { value: '10.90' } })
    fireEvent.change(priceInput(), { target: { value: 'abc' } })

    expect(priceInput()).toHaveAccessibleDescription('מחיר במספרים, עד שתי ספרות אחרי הנקודה')
  })

  it('shows at once for a price already typed on the row', async () => {
    const milk = await milkOnListAfterTrip()

    await updateEntry((await entryOf(milk)).id, { price: 11 })

    await openRowSheet('חלב')

    expect(priceInput()).toHaveAccessibleDescription('+₪1.10 מהפעם שעברה (₪9.90)')
  })

  it('compares with last time\'s price whatever unit it was bought in', async () => {
    const meat = await createItem('בשר טחון', NOW)

    await db.trips.add(
      trip({ id: 'last', finishedAt: NOW - 1, lines: [line({ itemId: meat, name: 'בשר טחון', amount: amount(1, 'kilogram'), price: 12 })] }),
    )
    await addToList(meat, NOW)
    await updateEntry((await entryOf(meat)).id, { amount: amount(500, 'gram') })

    await openRowSheet('בשר טחון')
    fireEvent.change(priceInput(), { target: { value: '7' } })

    expect(priceInput()).toHaveAccessibleDescription('−₪5 מהפעם שעברה (₪12)')
  })
})
