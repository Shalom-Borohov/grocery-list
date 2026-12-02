import { COMMON_COPY } from '../../../copy/common'
import { canPour } from '../../../domain/pourSet'
import { setsInOrder } from '../../../domain/setEntries'
import type { SavedSet } from '../../../domain/types'

type SetButtonsProps = {
  sets: SavedSet[]
  onPour: (setId: string) => void
}

export function SetButtons({ sets, onPour }: SetButtonsProps) {
  return (
    <section>
      <h2 className="section-heading">{COMMON_COPY.sets}</h2>
      <div className="picker-sets">
        {setsInOrder(sets).map((savedSet) => (
          <button
            key={savedSet.id}
            type="button"
            className="outline-button picker-set"
            disabled={!canPour(savedSet)}
            onClick={() => onPour(savedSet.id)}
          >
            <span dir="auto">{savedSet.name}</span>
            {COMMON_COPY.separator}
            {savedSet.entries.length}
          </button>
        ))}
      </div>
    </section>
  )
}
