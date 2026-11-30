import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { readLastBackup, saveLastBackup, useLastBackup } from '../../src/data/lastBackup'
import { freezeDate } from '../helpers/clock'

const NOW = new Date(2026, 10, 29, 10, 0).getTime()

const YESTERDAY = NOW - 24 * 60 * 60 * 1000

describe('last backup time', () => {
  freezeDate(NOW)

  it('is unknown until a backup is saved', () => {
    expect(readLastBackup()).toBeUndefined()

    saveLastBackup(YESTERDAY)

    expect(readLastBackup()).toBe(YESTERDAY)
  })

  it('saves a time from the future as now, so it cannot silence the reminder', () => {
    saveLastBackup(NOW + 30 * 24 * 60 * 60 * 1000)

    expect(readLastBackup()).toBe(NOW)
  })

  it('ignores the backup times the sibling apps keep on the same site', () => {
    localStorage.setItem('last-backup-at', String(YESTERDAY))
    localStorage.setItem('social-log:last-backup-at', String(YESTERDAY))

    expect(readLastBackup()).toBeUndefined()
  })

  it('reads a stored value that is not a time as no backup', () => {
    localStorage.setItem('grocery-list:last-backup-at', 'yesterday')
    expect(readLastBackup()).toBeUndefined()

    localStorage.setItem('grocery-list:last-backup-at', '')
    expect(readLastBackup()).toBeUndefined()
  })

  it('updates a screen reading it when a backup is saved', () => {
    const { result } = renderHook(() => useLastBackup())

    expect(result.current).toBeUndefined()

    act(() => saveLastBackup(YESTERDAY))

    expect(result.current).toBe(YESTERDAY)
  })
})
