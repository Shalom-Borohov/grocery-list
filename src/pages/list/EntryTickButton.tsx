import { useRef } from 'react'
import { TickRing } from '../../components/TickRing'

const DOUBLE_TAP_MS = 400

type EntryTickButtonProps = {
  isTaken: boolean
  label: string
  onTap: () => void
}

export function EntryTickButton({ isTaken, label, onTap }: EntryTickButtonProps) {
  const lastTapAt = useRef(Number.NEGATIVE_INFINITY)

  const tap = () => {
    const now = performance.now()

    if (now - lastTapAt.current < DOUBLE_TAP_MS) {
      return
    }

    lastTapAt.current = now
    onTap()
  }

  return (
    <button type="button" className="entry-tick-button" aria-label={label} aria-pressed={isTaken} onClick={tap}>
      <TickRing isTicked={isTaken} />
    </button>
  )
}
