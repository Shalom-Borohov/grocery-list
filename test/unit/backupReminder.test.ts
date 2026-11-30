import { describe, expect, it } from 'vitest'
import { backupReminder } from '../../src/domain/backupReminder'
import { item } from '../helpers/records'

const at = (month: number, day: number, hour = 10) => new Date(2026, month - 1, day, hour).getTime()

const milkAddedOn = (time: number) => [item({ id: 'milk', name: 'חלב', createdAt: time })]

describe('backup reminder', () => {
  it('stays quiet while there are no items, even with an old backup', () => {
    expect(backupReminder([], undefined, '2026-11-29')).toBeUndefined()
    expect(backupReminder([], at(10, 1), '2026-11-29')).toBeUndefined()
  })

  it('waits a week after the first item before asking for a first backup', () => {
    const items = [item({ id: 'bread', name: 'לחם', createdAt: at(11, 25) }), ...milkAddedOn(at(11, 22))]

    expect(backupReminder(items, undefined, '2026-11-28')).toBeUndefined()
    expect(backupReminder(items, undefined, '2026-11-29')).toEqual({ kind: 'never' })
  })

  it('asks again once seven days have passed since the last backup', () => {
    const items = milkAddedOn(at(10, 1))

    expect(backupReminder(items, at(11, 23), '2026-11-29')).toBeUndefined()
    expect(backupReminder(items, at(11, 22), '2026-11-29')).toEqual({ kind: 'stale', days: 7 })
    expect(backupReminder(items, at(11, 21), '2026-11-29')).toEqual({ kind: 'stale', days: 8 })
  })

  it('counts calendar dates, so a late-night backup is due on the seventh date', () => {
    expect(backupReminder(milkAddedOn(at(10, 1)), at(11, 22, 23), '2026-11-29')).toEqual({ kind: 'stale', days: 7 })
  })

  it('counts the same across the change back from daylight saving time', () => {
    expect(backupReminder(milkAddedOn(at(10, 1)), at(10, 22), '2026-10-29')).toEqual({ kind: 'stale', days: 7 })
  })
})
