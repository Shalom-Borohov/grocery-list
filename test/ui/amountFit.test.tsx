import { screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { addToList } from '../../src/data/listRepo'
import { resetDb } from '../helpers/db'
import { amount, CREATED_AT } from '../helpers/records'
import { renderAt } from '../helpers/renderAt'
import { seedItem } from '../helpers/seed'

describe('a long amount fits its column', () => {
  beforeEach(resetDb)

  it('marks a list row numeral with its length', async () => {
    await addToList(await seedItem('קמח', { usualAmount: amount(2500, 'gram') }), CREATED_AT)
    renderAt('/tabs/list')

    expect(await screen.findByText('2,500')).toHaveClass('amount-numeral', 'is-length-5')
  })

  it('marks the item page numeral with its length', async () => {
    renderAt(`/tabs/items/item/${await seedItem('אורז', { usualAmount: amount(500, 'gram') })}`)

    expect(await screen.findByText('500')).toHaveClass('amount-numeral', 'is-large', 'is-length-3')
  })
})
