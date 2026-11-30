import { useId } from 'react'
import { ShareIcon } from '../../components/icons'
import { useBackupExport } from '../../components/useBackupExport'
import { useToday } from '../../components/useToday'
import { COMMON_COPY } from '../../copy/common'
import { useLastBackup } from '../../data/lastBackup'
import { type BackupReminder, backupReminder } from '../../domain/backupReminder'
import type { Item } from '../../domain/types'
import { LIST_COPY } from './copy'
import { useSlowPending } from './useSlowPending'

const reminderText = (reminder: BackupReminder) =>
  reminder.kind === 'never' ? COMMON_COPY.neverBackedUp : LIST_COPY.lastBackupDaysAgo(reminder.days)

function actionText(isPreparingShown: boolean, fileAwaitingTap: File | undefined) {
  if (isPreparingShown) {
    return LIST_COPY.preparingBackup
  }

  return fileAwaitingTap ? COMMON_COPY.backupReady : COMMON_COPY.exportBackup
}

export function BackupReminderRow({ items }: { items: Item[] }) {
  const reminder = backupReminder(items, useLastBackup(), useToday())
  const { exportData, fileAwaitingTap, isPreparing, shareAgain } = useBackupExport()
  const isPreparingShown = useSlowPending(isPreparing)
  const nameId = useId()
  const secondaryId = useId()

  if (!reminder) {
    return null
  }

  const share = () => void (fileAwaitingTap ? shareAgain(fileAwaitingTap) : exportData())

  return (
    <button
      type="button"
      className="label-row backup-reminder-row"
      aria-labelledby={nameId}
      aria-describedby={secondaryId}
      onClick={share}
    >
      <span className="label-row-column">
        <ShareIcon />
      </span>
      <span className="label-row-body">
        <span className="label-row-text">
          <span id={nameId} className="label-row-name">
            <span className="label-row-name-text">{reminderText(reminder)}</span>
          </span>
          <span id={secondaryId} className="label-row-secondary" aria-live="polite">
            {actionText(isPreparingShown, fileAwaitingTap)}
          </span>
        </span>
      </span>
    </button>
  )
}
