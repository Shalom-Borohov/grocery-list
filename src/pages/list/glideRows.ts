const GLIDE_MS = 250

const GLIDE_EASING = 'cubic-bezier(0.77, 0, 0.175, 1)'

const GLIDE_SELECTOR = '[data-glide-id]'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

export type RowTops = Map<string, number>

type GlidingElement = { glideId: string; element: HTMLElement }

function glidingElements(container: HTMLElement): GlidingElement[] {
  const found: GlidingElement[] = []

  for (const element of container.querySelectorAll<HTMLElement>(GLIDE_SELECTOR)) {
    const { glideId } = element.dataset

    if (glideId !== undefined) {
      found.push({ glideId, element })
    }
  }

  return found
}

export const rowTops = (container: HTMLElement): RowTops =>
  new Map(glidingElements(container).map(({ glideId, element }) => [glideId, element.getBoundingClientRect().top]))

export function glideRows(container: HTMLElement, before: RowTops) {
  if (window.matchMedia(REDUCED_MOTION).matches) {
    return
  }

  const moves = glidingElements(container).map(({ glideId, element }) => {
    const topBefore = before.get(glideId)

    return { element, distance: topBefore === undefined ? 0 : topBefore - element.getBoundingClientRect().top }
  })

  for (const { element, distance } of moves) {
    if (distance !== 0) {
      element.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], {
        duration: GLIDE_MS,
        easing: GLIDE_EASING,
      })
    }
  }
}
