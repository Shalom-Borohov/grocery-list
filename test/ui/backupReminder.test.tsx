import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { createItem } from '../../src/data/itemsRepo'
import { saveLastBackup } from '../../src/data/lastBackup'
import { addToList, toggleMissing, toggleTaken } from '../../src/data/listRepo'
import { finishShopping } from '../../src/data/tripsRepo'
import { freezeDate, SETTLED_WITHIN_MS, SLOW_TEST_MS } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { toastMessages } from '../helpers/overlays'
import { sharedArchive } from '../helpers/recovery'
import { renderAt } from '../helpers/renderAt'
import { expiredTap, removeShare, stubShare } from '../helpers/share'

const DAY_MS = 24 * 60 * 60 * 1000

const NOW = new Date(2026, 10, 29, 10, 0).getTime()

const daysAgo = (days: number) => NOW - days * DAY_MS

const EIGHT_DAYS = 'הגיבוי האחרון לפני 8 ימים'

const EMPTY_LIST = 'הרשימה ריקה. מה שנגמר בבית מוסיפים בכפתור +.'

const reminderRow = () => screen.queryByRole('button', { name: /גיבוי/ })

async function openListBackedUpEightDaysAgo() {
  await addToList(await createItem('חלב', daysAgo(30)), daysAgo(30))
  saveLastBackup(daysAgo(8))
  renderAt('/tabs/list')

  return screen.findByRole('button', { name: EIGHT_DAYS })
}

describe('the backup reminder on the list', () => {
  freezeDate(NOW)

  beforeEach(async () => {
    await resetDb()
    removeShare()
  })

  it('asks for a first backup a week after the first item', async () => {
    await createItem('חלב', daysAgo(7))
    renderAt('/tabs/list')

    expect(await screen.findByRole('button', { name: 'עדיין לא נעשה גיבוי' })).toBeVisible()
    expect(screen.getByText('ייצוא גיבוי')).toBeVisible()
  })

  it('stays away on a phone with no items', async () => {
    renderAt('/tabs/list')

    expect(await screen.findByText(EMPTY_LIST)).toBeVisible()
    expect(reminderRow()).not.toBeInTheDocument()
  })

  it('stays away during the first week after the first item', async () => {
    await createItem('חלב', daysAgo(6))
    renderAt('/tabs/list')

    expect(await screen.findByText(EMPTY_LIST)).toBeVisible()
    expect(reminderRow()).not.toBeInTheDocument()
  })

  it('says how long ago the last backup was, and stays away for a week after one', async () => {
    await createItem('חלב', daysAgo(30))
    saveLastBackup(daysAgo(6))
    renderAt('/tabs/list')

    expect(await screen.findByText(EMPTY_LIST)).toBeVisible()
    expect(reminderRow()).not.toBeInTheDocument()

    saveLastBackup(daysAgo(8))

    expect(await screen.findByRole('button', { name: EIGHT_DAYS })).toBeVisible()
  })

  it('sits above the list at home and steps aside while a trip is open', async () => {
    const milk = await createItem('חלב', daysAgo(30))
    const entry = await addToList(milk, daysAgo(30))

    saveLastBackup(daysAgo(8))
    renderAt('/tabs/list')

    const row = await screen.findByRole('button', { name: EIGHT_DAYS })

    expect(row.compareDocumentPosition(screen.getByRole('button', { name: 'חלב' }))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)

    await toggleTaken(entry, NOW)
    await waitFor(() => expect(reminderRow()).not.toBeInTheDocument())

    await toggleTaken(entry, NOW)
    await toggleMissing(entry)
    expect(await screen.findByText('1 לא היה')).toBeVisible()
    expect(reminderRow()).not.toBeInTheDocument()

    await finishShopping({ receipts: [] }, NOW)
    expect(await screen.findByRole('button', { name: EIGHT_DAYS })).toBeVisible()
  })

  it('stays through the first tick of a trip and steps aside when the list settles', async () => {
    await openListBackedUpEightDaysAgo()

    fireEvent.click(screen.getByRole('button', { name: 'נלקח: חלב' }))

    expect(await screen.findByRole('heading', { name: 'נשארו 0' })).toBeInTheDocument()
    expect(reminderRow()).toBeInTheDocument()
    await waitFor(() => expect(reminderRow()).not.toBeInTheDocument(), { timeout: SETTLED_WITHIN_MS })
  }, SLOW_TEST_MS)

  it('shares the backup zip on a tap, and goes away once shared', async () => {
    const share = stubShare()

    fireEvent.click(await openListBackedUpEightDaysAgo())

    expect((await sharedArchive(share)).fileName).toBe('groceries-backup-2026-11-29.zip')
    await waitFor(() => expect(reminderRow()).not.toBeInTheDocument())
  })

  it('stays, with no message, when the share sheet is closed without sharing', async () => {
    const share = stubShare(() => Promise.reject(new DOMException('cancelled', 'AbortError')))

    fireEvent.click(await openListBackedUpEightDaysAgo())

    await waitFor(() => expect(share).toHaveBeenCalledOnce())
    expect(screen.getByRole('button', { name: EIGHT_DAYS })).toBeVisible()
    expect(toastMessages()).toEqual([])
  })

  it('says the action failed and stays when sharing fails', async () => {
    stubShare(() => Promise.reject(new Error('share failed')))

    fireEvent.click(await openListBackedUpEightDaysAgo())

    await waitFor(() => expect(toastMessages()).toEqual(['הפעולה לא הצליחה']))
    expect(screen.getByRole('button', { name: EIGHT_DAYS })).toBeVisible()
  })

  it('offers the ready file for another tap when the share tap expired', async () => {
    const share = stubShare(expiredTap)

    fireEvent.click(await openListBackedUpEightDaysAgo())

    expect(await screen.findByText('הגיבוי מוכן לשיתוף.')).toBeVisible()

    share.mockResolvedValue(undefined)
    fireEvent.click(screen.getByRole('button', { name: EIGHT_DAYS }))

    await waitFor(() => expect(share).toHaveBeenCalledTimes(2))
    expect(share.mock.calls[1][0].files).toEqual(share.mock.calls[0][0].files)
    await waitFor(() => expect(reminderRow()).not.toBeInTheDocument())
  })

  it('opens one share for two quick taps', async () => {
    const share = stubShare()
    const row = await openListBackedUpEightDaysAgo()

    fireEvent.click(row)
    fireEvent.click(row)

    await waitFor(() => expect(reminderRow()).not.toBeInTheDocument())
    expect(share).toHaveBeenCalledOnce()
  })
})
