import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { createItem } from '../../src/data/itemsRepo'
import { addToList } from '../../src/data/listRepo'
import { allRecords } from '../../src/data/recordsContext'
import { resetDb } from '../helpers/db'
import { sheetOf } from '../helpers/ionic'
import { alertDismissed, alertShown, answerAlert } from '../helpers/overlays'
import { renderAt } from '../helpers/renderAt'

const NOW = 1_700_000_000_000

const LIVE_QUERY_TIMEOUT = 5000

const placeOf = async (name: string) => (await allRecords()).items.find((candidate) => candidate.name === name)?.place

async function openRowSheet(name: string) {
  fireEvent.click(await screen.findByRole('button', { name }))

  return sheetOf(await screen.findByRole('button', { name: 'הסרה מהרשימה' }))
}

describe('the place in a row sheet', () => {
  beforeEach(resetDb)

  it('gives the item a new place, changes it to another, and a second tap clears it', async () => {
    await addToList(await createItem('חלב', NOW), NOW)
    await createItem('ביצים', NOW, 'סופר')

    renderAt('/tabs/list')

    const sheet = await openRowSheet('חלב')
    const places = within(sheet).getByRole('group', { name: 'מקום' })
    const shown = alertShown()

    fireEvent.click(within(places).getByRole('button', { name: 'מקום חדש' }))
    await shown

    const dismissed = alertDismissed()

    answerAlert(' ירקן ', 'הוספה')
    await dismissed
    await waitFor(async () => expect(await placeOf('חלב')).toBe('ירקן'))

    fireEvent.click(await within(places).findByRole('button', { name: 'סופר' }))
    await waitFor(async () => expect(await placeOf('חלב')).toBe('סופר'))
    expect(within(places).getByRole('button', { name: 'סופר' })).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(within(places).getByRole('button', { name: 'סופר' }))
    await waitFor(async () => expect(await placeOf('חלב')).toBeUndefined())
  })

  it('takes the existing spelling when "מקום חדש" names a place that already exists', async () => {
    await addToList(await createItem('חלב', NOW), NOW)
    await createItem('ביצים', NOW, 'Rami Levy')

    renderAt('/tabs/list')

    const sheet = await openRowSheet('חלב')
    const shown = alertShown()

    fireEvent.click(within(within(sheet).getByRole('group', { name: 'מקום' })).getByRole('button', { name: 'מקום חדש' }))
    await shown
    answerAlert('rami levy', 'הוספה')

    await waitFor(async () => expect(await placeOf('חלב')).toBe('Rami Levy'))
  })

  it('stays open when its row moves out of the place shown', async () => {
    await addToList(await createItem('עגבניות', NOW, 'ירקן'), NOW)
    await createItem('מלפפון', NOW, 'ירקן')
    await createItem('חלב', NOW, 'סופר')

    renderAt('/tabs/list')
    fireEvent.click(within(await screen.findByRole('group', { name: 'מקום' })).getByRole('button', { name: 'ירקן' }))

    const sheet = await openRowSheet('עגבניות')

    fireEvent.click(within(within(sheet).getByRole('group', { name: 'מקום' })).getByRole('button', { name: 'סופר' }))

    await waitFor(() => expect(screen.queryByRole('button', { name: 'נלקח: עגבניות' })).toBeNull(), {
      timeout: LIVE_QUERY_TIMEOUT,
    })
    expect(within(sheet).getByRole('button', { name: 'הסרה מהרשימה' })).toBeVisible()
    expect(await placeOf('עגבניות')).toBe('סופר')
  })
})
