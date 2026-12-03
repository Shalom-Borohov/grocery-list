import { fireEvent, screen, within } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { setItemPhoto } from '../../src/data/itemsRepo'
import { addToList, toggleMissing } from '../../src/data/listRepo'
import { finishShopping } from '../../src/data/tripsRepo'
import { resetDb } from '../helpers/db'
import { modalShown, SHOWN_MODAL, shownSheetName } from '../helpers/overlays'
import { shrunkPhoto, stubObjectUrls } from '../helpers/photo'
import { renderPicker } from '../helpers/picker'
import { amount, CREATED_AT } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { seedItem, seedSet } from '../helpers/seed'

const ENGLISH_NAME = 'Coca Cola'

const ENGLISH_LABEL = 'Coca Cola · 1.5 ליטר'

stubObjectUrls()

const seedEnglishItem = () => seedItem(ENGLISH_NAME, { size: '1.5 ליטר', usualAmount: amount(2) })

describe('an English name keeps the Hebrew edge', () => {
  beforeEach(resetDb)

  it('sets only the name text of a list row in its own direction, not the row', async () => {
    await addToList(await seedEnglishItem(), CREATED_AT)
    renderAt('/tabs/list')

    const nameText = await screen.findByText(ENGLISH_NAME)

    expect(nameText).toHaveAttribute('dir', 'auto')
    expect(nameText.parentElement).not.toHaveAttribute('dir')
  })

  it('sets an English size of a list row in its own direction', async () => {
    await addToList(await seedItem('בירה', { size: '330ml can' }), CREATED_AT)
    renderAt('/tabs/list')

    expect(await screen.findByText('330ml can')).toHaveAttribute('dir', 'auto')
  })

  it('keeps an English note under a row in its own direction, last on its line', async () => {
    await addToList(await seedItem('קמח', { note: 'Ask at the deli' }), CREATED_AT)
    renderAt('/tabs/list')

    const note = await screen.findByText('Ask at the deli')

    expect(note).toHaveAttribute('dir', 'auto')
    expect(note.parentElement?.lastElementChild).toBe(note)
  })

  it('keeps "לא היה בפעם שעברה" in its own element, so it can end in "…"', async () => {
    await toggleMissing(await addToList(await seedItem('קמח'), CREATED_AT))
    await finishShopping({ receipts: [] }, CREATED_AT)
    renderAt('/tabs/list')

    const missed = await screen.findByText('לא היה בפעם שעברה')

    expect(missed.parentElement).toHaveClass('label-row-secondary')
  })

  it('sets only the name inside the photo viewer title in its own direction', async () => {
    const itemId = await seedEnglishItem()

    await setItemPhoto(itemId, shrunkPhoto(new ArrayBuffer(4), new ArrayBuffer(2)))
    renderAt(`/tabs/items/item/${itemId}`)

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: 'הצגת התמונה' }))
    await shown

    const titleName = (await screen.findAllByText(ENGLISH_NAME)).find((element) =>
      element.closest(`${SHOWN_MODAL} ion-title`),
    )

    expect(shownSheetName()).toBe(ENGLISH_LABEL)
    expect(titleName).toHaveAttribute('dir', 'auto')
  })

  it('sets only the name inside the item page heading in its own direction', async () => {
    renderAt(`/tabs/items/item/${await seedEnglishItem()}`)

    const heading = await screen.findByRole('heading', { level: 1, name: ENGLISH_LABEL })

    expect(heading).not.toHaveAttribute('dir')
    expect(within(heading).getByText(ENGLISH_NAME)).toHaveAttribute('dir', 'auto')
  })

  it('sets only the name inside a set page title in its own direction', async () => {
    const setId = await seedSet('Weekly', [await seedEnglishItem()], CREATED_AT)

    renderAt(`/tabs/items/sets/${setId}`)

    const heading = await screen.findByRole('heading', { level: 1, name: 'Weekly' })

    expect(heading).not.toHaveAttribute('dir')
    expect(within(heading).getByText('Weekly')).toHaveAttribute('dir', 'auto')
  })

  it('sets only the name inside a row sheet title in its own direction, and keeps the sheet name', async () => {
    await addToList(await seedEnglishItem(), CREATED_AT)
    renderAt('/tabs/list')

    const shown = modalShown()

    fireEvent.click(await screen.findByRole('button', { name: `כמות ומחיר: ${ENGLISH_LABEL} · 2` }))
    await shown

    const title = await screen.findByRole('button', { name: `עריכת שם: ${ENGLISH_LABEL}` })

    expect(within(title).getByText(ENGLISH_NAME)).toHaveAttribute('dir', 'auto')
    expect(shownSheetName()).toBe(ENGLISH_LABEL)
  })

  it('sets only the set name of a picker set button in its own direction', async () => {
    await seedSet('Weekly', [await seedEnglishItem()], CREATED_AT)
    renderPicker()

    const setButton = await screen.findByRole('button', { name: 'Weekly · 1' })

    expect(within(setButton).getByText('Weekly')).toHaveAttribute('dir', 'auto')
  })
})
