import { COMMON_COPY } from '../copy/common'
import { placeChoices, spellingOf } from '../domain/places'
import './ChoiceGroup.css'
import { PlusIcon } from './icons'
import './PlaceField.css'
import { useNamePrompt } from './useNamePrompt'

type PlaceFieldProps = {
  places: string[]
  place: string | undefined
  onChange: (place: string | undefined) => void
}

export function PlaceField({ places, place, onChange }: PlaceFieldProps) {
  const askName = useNamePrompt()

  const askNewPlace = () =>
    askName({
      header: COMMON_COPY.newPlace,
      placeholder: COMMON_COPY.placeName,
      confirmText: COMMON_COPY.add,
      save: async (name) => onChange(spellingOf(places, name)),
    })

  return (
    <section className="place-field">
      <span className="field-label" aria-hidden="true">
        {COMMON_COPY.place}
      </span>
      <div className="choice-group" role="group" aria-label={COMMON_COPY.place}>
        {placeChoices(places, place).map((choice) => (
          <button
            key={choice}
            type="button"
            className="choice"
            aria-pressed={choice === place}
            onClick={() => onChange(choice === place ? undefined : choice)}
          >
            {choice}
          </button>
        ))}
        <button type="button" className="choice place-new" onClick={askNewPlace}>
          <PlusIcon />
          {COMMON_COPY.newPlace}
        </button>
      </div>
    </section>
  )
}
