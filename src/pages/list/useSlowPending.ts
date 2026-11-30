import { useEffect, useRef, useState } from 'react'

const SHOWN_AFTER_MS = 300

const SHOWN_AT_LEAST_MS = 500

export function useSlowPending(isPending: boolean) {
  const [isShown, setShown] = useState(false)
  const shownAt = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (isPending) {
      const timer = setTimeout(() => {
        shownAt.current = Date.now()
        setShown(true)
      }, SHOWN_AFTER_MS)

      return () => clearTimeout(timer)
    }

    if (shownAt.current === undefined) {
      return
    }

    const hideAfter = Math.max(shownAt.current + SHOWN_AT_LEAST_MS - Date.now(), 0)

    const timer = setTimeout(() => {
      shownAt.current = undefined
      setShown(false)
    }, hideAfter)

    return () => clearTimeout(timer)
  }, [isPending])

  return isShown
}
