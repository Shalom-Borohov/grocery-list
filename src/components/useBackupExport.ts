import { useIonViewWillLeave } from '@ionic/react'
import { COMMON_COPY } from '../copy/common'
import { saveLastBackup } from '../data/lastBackup'
import { freshBackupFile } from './backupFile'
import { useFileDelivery } from './useFileDelivery'
import { useMessageToast } from './useMessageToast'

export function useBackupExport() {
  const toast = useMessageToast()

  const { exportData, fileAwaitingTap, isPreparing, shareAgain, forgetFile } = useFileDelivery(
    freshBackupFile,
    () => {
      void toast(COMMON_COPY.actionFailed)
    },
    () => saveLastBackup(Date.now()),
  )

  useIonViewWillLeave(forgetFile)

  return { exportData, fileAwaitingTap, isPreparing, shareAgain }
}
