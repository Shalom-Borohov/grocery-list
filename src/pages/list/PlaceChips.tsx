import '../../components/ChoiceGroup.css'
import { COMMON_COPY } from '../../copy/common'
import { LIST_COPY } from './copy'

type PlaceChipsProps = {
  places: string[]
  shown: string | undefined
  onChoose: (place: string | undefined) => void
}

export function PlaceChips({ places, shown, onChoose }: PlaceChipsProps) {
  return (
    <div className="choice-group place-chips" role="group" aria-label={COMMON_COPY.place}>
      <button type="button" className="choice" aria-pressed={shown === undefined} onClick={() => onChoose(undefined)}>
        {LIST_COPY.allPlaces}
      </button>
      {places.map((place) => (
        <button key={place} type="button" className="choice" aria-pressed={place === shown} onClick={() => onChoose(place)}>
          {place}
        </button>
      ))}
    </div>
  )
}
