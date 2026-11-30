import { fireEvent, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createItem } from '../../src/data/itemsRepo'
import { freezeDate } from '../helpers/clock'
import { resetDb } from '../helpers/db'
import { renderAt } from '../helpers/renderAt'
import { stubShare } from '../helpers/share'

const zip = vi.hoisted(() => {
  const state = { finish: (_file: File) => {} }

  return {
    state,
    build: () => new Promise<File>((resolve) => (state.finish = resolve)),
  }
})

vi.mock('../../src/components/backupFile', () => ({ freshBackupFile: zip.build }))

const NOW = new Date(2026, 10, 29, 10, 0).getTime()

describe('a backup that takes a while to make', () => {
  freezeDate(NOW)
  beforeEach(resetDb)

  it('says the backup is being made until it is ready to share', async () => {
    const share = stubShare()

    await createItem('חלב', NOW - 30 * 24 * 60 * 60 * 1000)
    renderAt('/tabs/list')
    fireEvent.click(await screen.findByRole('button', { name: 'עדיין לא נעשה גיבוי' }))

    expect(await screen.findByText('מכין גיבוי…')).toBeVisible()

    zip.state.finish(new File(['zip'], 'groceries-backup-2026-11-29.zip', { type: 'application/zip' }))

    await waitFor(() => expect(share).toHaveBeenCalledOnce())
  })
})
