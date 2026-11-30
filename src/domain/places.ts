import { compareNames } from './itemNames'
import { normalizeText } from './text'
import type { Item } from './types'

const sortedPlaces = (places: Iterable<string>) => [...new Set(places)].toSorted(compareNames)

export const placesOf = (items: Item[]) => sortedPlaces(items.flatMap(({ place }) => (place ? [place] : [])))

export const isInPlace = (item: Item, place: string | undefined) =>
  place === undefined || item.place === undefined || item.place === place

export const placeChoices = (places: string[], chosen: string | undefined) =>
  chosen === undefined ? places : sortedPlaces([...places, chosen])

export const spellingOf = (places: string[], typed: string) =>
  places.find((place) => normalizeText(place) === normalizeText(typed)) ?? typed
