import { fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createItem, setItemPhoto } from '../../src/data/itemsRepo'
import { readLastBackup, saveLastBackup } from '../../src/data/lastBackup'
import { addToList, toggleTaken } from '../../src/data/listRepo'
import { finishShopping } from '../../src/data/tripsRepo'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { shrunkPhoto } from '../helpers/photo'
import { renderAt } from '../helpers/renderAt'
import { expiredTap, removeShare, stubShare } from '../helpers/share'

const NOW = 1_700_000_000_000

const PHOTO = shrunkPhoto(new Uint8Array([1]).buffer, new Uint8Array([2]).buffer)

describe('settings', () => {
  beforeEach(resetDb)

  it('says what the backup holds: items, trips and photos', async () => {
    const milk = await createItem('חלב', NOW)

    await createItem('ביצים', NOW)
    await setItemPhoto(milk, PHOTO)
    await toggleTaken(await addToList(milk, NOW), NOW)
    await finishShopping({ receipts: [PHOTO] }, NOW + 1)

    renderAt('/tabs/settings')

    expect(await screen.findByText('2 מצרכים · קנייה אחת · 2 תמונות')).toBeVisible()
    expect(screen.getByRole('heading', { level: 1, name: 'הגדרות' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'ייצוא גיבוי' })).toBeVisible()
    expect(screen.getByText(/^גרסה 0\.22\.2/)).toBeInTheDocument()
  })

  it('says only that the data stays on this phone and asks for a backup now and then', async () => {
    renderAt('/tabs/settings')

    expect(await screen.findByText('הנתונים שמורים רק בטלפון הזה, אז כדאי לייצא גיבוי מדי פעם.')).toBeVisible()
  })

  describe('the last backup', () => {
    const TODAY = new Date(2026, 10, 29, 10, 0).getTime()

    freezeDate(TODAY)

    afterEach(removeShare)

    it('says when there has never been one', async () => {
      renderAt('/tabs/settings')

      expect(await screen.findByText('עדיין לא נעשה גיבוי')).toBeVisible()
    })

    it('says when it was made', async () => {
      saveLastBackup(new Date(2026, 10, 20, 21, 5).getTime())
      renderAt('/tabs/settings')

      expect(await screen.findByText('גיבוי אחרון: 20.11.2026, 21:05')).toBeVisible()
    })

    it('counts an export from settings once it is shared', async () => {
      const share = stubShare()

      renderAt('/tabs/settings')
      fireEvent.click(await screen.findByRole('button', { name: 'ייצוא גיבוי' }))

      await waitFor(() => expect(share).toHaveBeenCalledOnce())
      expect(await screen.findByText('גיבוי אחרון: 29.11.2026, 10:00')).toBeVisible()
      expect(readLastBackup()).toBe(TODAY)
    })

    it('keeps the button in place for the second tap and says the backup is ready under it', async () => {
      stubShare(expiredTap)
      renderAt('/tabs/settings')
      const exportButton = await screen.findByRole('button', { name: 'ייצוא גיבוי' })

      fireEvent.click(exportButton)

      const ready = await screen.findByText('הגיבוי מוכן לשיתוף.')
      const shareButton = screen.getByRole('button', { name: 'שיתוף' })

      expect(shareButton).toBe(exportButton)
      expect(shareButton.compareDocumentPosition(ready) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    })
  })
})
