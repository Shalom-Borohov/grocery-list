import { type RefObject, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { glideRows, type RowTops, rowTops } from './glideRows'

const SETTLE_AFTER_MS = 1500

const SCROLL_AREA = 'ion-content'

const STILL_BREAKERS = ['touchstart', 'touchmove', 'ionScroll'] as const

export type HeldOrder = { ids: string[]; wasFiling: boolean }

export function useHeldOrder(containerRef: RefObject<HTMLDivElement | null>) {
  const [held, setHeld] = useState<HeldOrder>()
  const settleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const topsBeforeSettle = useRef<RowTops>(undefined)

  const settleLater = () => {
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const container = containerRef.current

      if (container) {
        topsBeforeSettle.current = rowTops(container)
      }

      setHeld(undefined)
    }, SETTLE_AFTER_MS)
  }

  const hold = (snapshot: HeldOrder) => {
    setHeld((current) => current ?? snapshot)
    settleLater()
  }

  const release = () => {
    clearTimeout(settleTimer.current)
    setHeld(undefined)
  }

  useEffect(() => () => clearTimeout(settleTimer.current), [])

  const isHeld = held !== undefined

  useEffect(() => {
    const scrollArea = containerRef.current?.closest(SCROLL_AREA)

    if (!isHeld || !scrollArea) {
      return
    }

    for (const stillBreaker of STILL_BREAKERS) {
      scrollArea.addEventListener(stillBreaker, settleLater, { passive: true })
    }

    return () => {
      for (const stillBreaker of STILL_BREAKERS) {
        scrollArea.removeEventListener(stillBreaker, settleLater)
      }
    }
  })

  useLayoutEffect(() => {
    const container = containerRef.current
    const before = topsBeforeSettle.current

    if (isHeld || !container || !before) {
      return
    }

    topsBeforeSettle.current = undefined
    glideRows(container, before)
  }, [containerRef, isHeld])

  return { held, hold, release }
}
