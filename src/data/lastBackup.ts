import { useSyncExternalStore } from 'react'

export const LAST_BACKUP_KEY = 'grocery-list:last-backup-at'

const listeners = new Set<() => void>()

export function readLastBackup() {
  const stored = localStorage.getItem(LAST_BACKUP_KEY)

  if (!stored) {
    return undefined
  }

  const time = Number(stored)

  return Number.isFinite(time) ? time : undefined
}

export function saveLastBackup(time: number) {
  localStorage.setItem(LAST_BACKUP_KEY, String(Math.min(time, Date.now())))
  listeners.forEach((listener) => listener())
}

function subscribeToLastBackup(listener: () => void) {
  listeners.add(listener)

  return () => {
    listeners.delete(listener)
  }
}

export const useLastBackup = () => useSyncExternalStore(subscribeToLastBackup, readLastBackup)
