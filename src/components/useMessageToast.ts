import { useIonToast } from '@ionic/react'
import { bottomToastAnchor } from './toastAnchor'

const TOAST_DURATION_MS = 2500

export function useMessageToast() {
  const [presentToast, dismissToast] = useIonToast()

  return async (message: string) => {
    await dismissToast()

    const anchor = bottomToastAnchor()

    return presentToast({
      message,
      duration: TOAST_DURATION_MS,
      position: anchor ? 'bottom' : 'top',
      positionAnchor: anchor,
      swipeGesture: 'vertical',
    })
  }
}
