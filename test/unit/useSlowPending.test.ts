import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSlowPending } from '../../src/pages/list/useSlowPending'

const renderPending = () =>
  renderHook(({ isPending }) => useSlowPending(isPending), { initialProps: { isPending: false } })

describe('showing slow work', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows nothing for work that ends within 300ms', () => {
    const { result, rerender } = renderPending()

    rerender({ isPending: true })
    act(() => vi.advanceTimersByTime(299))
    rerender({ isPending: false })
    act(() => vi.advanceTimersByTime(1000))

    expect(result.current).toBe(false)
  })

  it('shows slow work after 300ms and keeps it shown for at least 500ms', () => {
    const { result, rerender } = renderPending()

    rerender({ isPending: true })
    act(() => vi.advanceTimersByTime(300))
    expect(result.current).toBe(true)

    act(() => vi.advanceTimersByTime(100))
    rerender({ isPending: false })
    act(() => vi.advanceTimersByTime(399))
    expect(result.current).toBe(true)

    act(() => vi.advanceTimersByTime(1))
    expect(result.current).toBe(false)
  })

  it('hides at once when the work ran past the 500ms', () => {
    const { result, rerender } = renderPending()

    rerender({ isPending: true })
    act(() => vi.advanceTimersByTime(1000))
    rerender({ isPending: false })
    act(() => vi.advanceTimersByTime(0))

    expect(result.current).toBe(false)
  })
})
