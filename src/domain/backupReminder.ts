import { dayDateOf, daysBetween } from './dayDate'
import type { Item } from './types'

export const BACKUP_INTERVAL_DAYS = 7

export type BackupReminder = { kind: 'never' } | { kind: 'stale'; days: number }

export function backupReminder(items: Item[], lastBackupAt: number | undefined, today: string): BackupReminder | undefined {
  if (items.length === 0) {
    return undefined
  }

  const since = lastBackupAt ?? Math.min(...items.map(({ createdAt }) => createdAt))
  const days = daysBetween(dayDateOf(since), today)

  if (days < BACKUP_INTERVAL_DAYS) {
    return undefined
  }

  return lastBackupAt === undefined ? { kind: 'never' } : { kind: 'stale', days }
}
