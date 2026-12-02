import { afterEach, beforeEach, vi } from 'vitest'

export function freezeDate(time: number) {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(time)
  })

  afterEach(() => {
    vi.useRealTimers()
  })
}

export const pause = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds))

export const PAST_DOUBLE_TAP_MS = 450

export const SHORT_OF_SETTLE_MS = 1000

export const SETTLED_WITHIN_MS = 3000

export const SLOW_TEST_MS = 10_000
