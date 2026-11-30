import { useState } from 'react'

const CHOSEN_PLACE_KEY = 'grocery-list.chosen-place'

export function useChosenPlace(places: string[]) {
  const [chosenPlace, setChosenPlace] = useState(() => localStorage.getItem(CHOSEN_PLACE_KEY))
  const isOutOfUse = chosenPlace !== null && !places.includes(chosenPlace)

  function choosePlace(place: string | undefined) {
    if (place === undefined) {
      localStorage.removeItem(CHOSEN_PLACE_KEY)
      setChosenPlace(null)

      return
    }

    localStorage.setItem(CHOSEN_PLACE_KEY, place)
    setChosenPlace(place)
  }

  if (isOutOfUse) {
    localStorage.removeItem(CHOSEN_PLACE_KEY)
    setChosenPlace(null)
  }

  const shownPlace = chosenPlace === null || isOutOfUse ? undefined : chosenPlace

  return [shownPlace, choosePlace] as const
}
