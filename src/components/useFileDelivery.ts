import { useEffect, useRef, useState } from 'react'
import { type DeliveryOutcome, deliverFile, shareFile } from './deliverFile'

export const FILE_KEPT_FOR_SECOND_TAP_MS = 60_000

const VISIBILITY_EVENT = 'visibilitychange'

export function useFileDelivery(prepareFile: () => Promise<File>, onFailure: () => void, onDelivered?: () => void) {
  const [fileAwaitingTap, setFileAwaitingTap] = useState<File>()
  const [isPreparing, setPreparing] = useState(false)
  const isDelivering = useRef(false)
  const forgetFile = () => setFileAwaitingTap(undefined)

  useEffect(() => {
    if (!fileAwaitingTap) {
      return
    }

    const timer = setTimeout(() => setFileAwaitingTap(undefined), FILE_KEPT_FOR_SECOND_TAP_MS)

    return () => clearTimeout(timer)
  }, [fileAwaitingTap])

  useEffect(() => {
    const takeTapsAgainWhenBack = () => {
      if (document.visibilityState === 'visible') {
        isDelivering.current = false
      }
    }

    document.addEventListener(VISIBILITY_EVENT, takeTapsAgainWhenBack)

    return () => document.removeEventListener(VISIBILITY_EVENT, takeTapsAgainWhenBack)
  }, [])

  async function deliver(prepare: () => Promise<File>, delivery: (file: File) => Promise<DeliveryOutcome>) {
    if (isDelivering.current) {
      return
    }

    isDelivering.current = true

    try {
      setPreparing(true)
      const file = await prepare().finally(() => setPreparing(false))
      const outcome = await delivery(file)

      setFileAwaitingTap(outcome === 'needsAnotherTap' ? file : undefined)

      if (outcome === 'delivered') {
        onDelivered?.()
      }
    } catch {
      forgetFile()
      onFailure()
    } finally {
      isDelivering.current = false
    }
  }

  const exportData = () => deliver(prepareFile, deliverFile)

  const shareAgain = (file: File) => deliver(async () => file, shareFile)

  return { exportData, fileAwaitingTap, isPreparing, shareAgain, forgetFile }
}
