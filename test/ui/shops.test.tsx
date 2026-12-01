import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { db } from '../../src/data/db'
import { allRecords } from '../../src/data/recordsContext'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { expectElementsInOrder } from '../helpers/ionic'
import {
  alertHeader,
  alertInput,
  alertMessage,
  alertShown,
  answerAlert,
  clickAlertButton,
  modalDismissed,
  modalShown,
  shownSheetName,
} from '../helpers/overlays'
import { renderAt } from '../helpers/renderAt'
import { shop, trip } from '../helpers/records'

const TODAY = new Date(2026, 10, 17, 9).getTime()

const MACHSANEI = shop({ id: 'machsanei', name: 'מחסני השוק', note: 'לבוא ב-21:00, ריק. סוגרים ב-22:30' })

const DEAL = shop({ id: 'deal', name: 'שופרסל דיל' })

const ATTRAKTSIA = shop({ id: 'attraktsia', name: 'אטרקציה' })

describe('shops on קניות', () => {
  beforeEach(resetDb)
  freezeDate(TODAY)

  it('lists the shops by name between the month total and the trips, each with its note', async () => {
    await db.shops.bulkAdd([MACHSANEI, DEAL, ATTRAKTSIA])
    await db.trips.add(trip({ id: 'nov-12', finishedAt: new Date(2026, 10, 12, 18).getTime(), total: 80 }))

    renderAt('/tabs/trips')

    const rail = await screen.findByRole('list', { name: 'חנויות' })
    const cards = within(rail).getAllByRole('button')

    expect(cards.map((card) => card.textContent)).toEqual([
      'אטרקציה',
      'מחסני השוק' + 'לבוא ב-21:00, ריק. סוגרים ב-22:30',
      'שופרסל דיל',
      'חנות חדשה',
    ])
    expect(within(rail).getByRole('button', { name: 'מחסני השוק' })).toHaveAccessibleDescription(
      'לבוא ב-21:00, ריק. סוגרים ב-22:30',
    )
    expectElementsInOrder([screen.getByRole('region', { name: 'נובמבר' }), rail, screen.getByRole('link')])
  })

  it('offers only "חנות חדשה", with no heading, before the first shop', async () => {
    renderAt('/tabs/trips')

    expect(await screen.findByRole('button', { name: 'חנות חדשה' })).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'חנויות' })).not.toBeInTheDocument()
    expectElementsInOrder([screen.getByText('קניות שהסתיימו יופיעו כאן.'), screen.getByRole('button', { name: 'חנות חדשה' })])
  })

  it('adds a shop by name and opens it to write its note, saved as it is typed', async () => {
    renderAt('/tabs/trips')

    const asked = alertShown()

    fireEvent.click(await screen.findByRole('button', { name: 'חנות חדשה' }))
    await asked

    expect(alertHeader()).toBe('חנות חדשה')
    expect(alertInput()).toHaveAttribute('placeholder', 'שם החנות')

    const opened = modalShown()

    answerAlert('  מחסני השוק ', 'הוספה')
    await opened

    await waitFor(() => expect(shownSheetName()).toBe('מחסני השוק'))

    fireEvent.change(screen.getByRole('textbox', { name: 'הערה' }), { target: { value: ' לבוא ב-21:00 ' } })

    await waitFor(async () =>
      expect((await allRecords()).shops).toEqual([expect.objectContaining({ name: 'מחסני השוק', note: 'לבוא ב-21:00' })]),
    )
    await waitFor(() =>
      expect(
        within(screen.getByRole('list', { name: 'חנויות' })).getByRole('button', { name: 'מחסני השוק' }),
      ).toHaveAccessibleDescription('לבוא ב-21:00'),
    )

    fireEvent.change(screen.getByRole('textbox', { name: 'הערה' }), { target: { value: '  ' } })

    await waitFor(async () => expect((await allRecords()).shops[0].note).toBeUndefined())
  })

  it('renames a shop from the title of its sheet', async () => {
    await db.shops.add(MACHSANEI)
    await openShop('מחסני השוק')

    const asked = alertShown()

    fireEvent.click(screen.getByRole('button', { name: 'עריכת שם: מחסני השוק' }))
    await asked

    expect(alertHeader()).toBe('עריכת שם')
    expect(alertInput().value).toBe('מחסני השוק')

    answerAlert('מחסני השוק רמות', 'שמירה')

    await waitFor(() => expect(shownSheetName()).toBe('מחסני השוק רמות'))
    expect(screen.getByRole('button', { name: 'מחסני השוק רמות' })).toBeVisible()
    expect((await allRecords()).shops.map(({ name }) => name)).toEqual(['מחסני השוק רמות'])
  })

  it('deletes a shop only after asking, and closes its sheet', async () => {
    await db.shops.bulkAdd([MACHSANEI, DEAL])
    await openShop('מחסני השוק')
    await askToDelete()

    expect(alertHeader()).toBe('למחוק את מחסני השוק?')
    expect(alertMessage()).toBe('ההערה תימחק איתה.')

    clickAlertButton('ביטול')

    expect((await allRecords()).shops).toHaveLength(2)

    await askToDelete()

    const closed = modalDismissed()

    clickAlertButton('מחיקה')
    await closed

    expect((await allRecords()).shops).toEqual([DEAL])
    expect(screen.queryByRole('button', { name: 'מחסני השוק' })).not.toBeInTheDocument()
  })
})

async function openShop(name: string) {
  renderAt('/tabs/trips')

  const opened = modalShown()

  fireEvent.click(await screen.findByRole('button', { name }))
  await opened
}

async function askToDelete() {
  const asked = alertShown()

  fireEvent.click(screen.getByRole('button', { name: 'מחיקת החנות' }))
  await asked
}
