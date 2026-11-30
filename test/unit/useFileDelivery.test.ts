import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FILE_KEPT_FOR_SECOND_TAP_MS, useFileDelivery } from '../../src/components/useFileDelivery'
import { stubObjectUrls } from '../helpers/photo'
import { expiredTap, removeShare, stubShare } from '../helpers/share'
import { leaveAndComeBack } from '../helpers/visibility'

const backup = new File(['zip'], 'groceries-backup-2026-11-26.zip', { type: 'application/zip' })

const prepareBackup = () => Promise.resolve(backup)

describe('delivering a file', () => {
  afterEach(() => {
    vi.useRealTimers()
    removeShare()
  })

  it('keeps a file whose share tap expired for a minute, then forgets it', async () => {
    vi.useFakeTimers()
    stubShare(expiredTap)

    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn()))

    await act(() => result.current.exportData())
    expect(result.current.fileAwaitingTap).toBe(backup)

    act(() => vi.advanceTimersByTime(FILE_KEPT_FOR_SECOND_TAP_MS - 1))
    expect(result.current.fileAwaitingTap).toBe(backup)

    act(() => vi.advanceTimersByTime(1))
    expect(result.current.fileAwaitingTap).toBeUndefined()
  })

  it('shares the kept file again and forgets it once shared', async () => {
    const share = stubShare(expiredTap)
    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn()))

    await act(() => result.current.exportData())
    share.mockResolvedValue(undefined)
    await act(() => result.current.shareAgain(backup))

    expect(share).toHaveBeenLastCalledWith({ files: [backup] })
    expect(result.current.fileAwaitingTap).toBeUndefined()
  })

  it('reports a completed share as delivered', async () => {
    stubShare()
    const onDelivered = vi.fn()
    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn(), onDelivered))

    await act(() => result.current.exportData())

    expect(onDelivered).toHaveBeenCalledOnce()
  })

  it('does not report a cancelled share as delivered or as a failure', async () => {
    stubShare(() => Promise.reject(new DOMException('cancelled', 'AbortError')))
    const onFailure = vi.fn()
    const onDelivered = vi.fn()
    const { result } = renderHook(() => useFileDelivery(prepareBackup, onFailure, onDelivered))

    await act(() => result.current.exportData())

    expect(onDelivered).not.toHaveBeenCalled()
    expect(onFailure).not.toHaveBeenCalled()
    expect(result.current.fileAwaitingTap).toBeUndefined()
  })

  it('reports the second tap of an expired share as delivered', async () => {
    const share = stubShare(expiredTap)
    const onDelivered = vi.fn()
    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn(), onDelivered))

    await act(() => result.current.exportData())
    expect(onDelivered).not.toHaveBeenCalled()

    share.mockResolvedValue(undefined)
    await act(() => result.current.shareAgain(backup))

    expect(onDelivered).toHaveBeenCalledOnce()
  })

  describe('where files cannot be shared', () => {
    stubObjectUrls()

    it('downloads the file and reports it as delivered', async () => {
      const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
      const onDelivered = vi.fn()
      const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn(), onDelivered))

      await act(() => result.current.exportData())

      expect(click).toHaveBeenCalledOnce()
      expect(onDelivered).toHaveBeenCalledOnce()
      click.mockRestore()
    })
  })

  it('ignores a second tap while the first is still sharing', async () => {
    let finishSharing = () => {}
    const share = stubShare(() => new Promise<void>((resolve) => (finishSharing = resolve)))
    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn()))

    const firstTap = result.current.exportData()
    await act(() => result.current.exportData())
    finishSharing()
    await act(() => firstTap)

    expect(share).toHaveBeenCalledOnce()
  })

  it('takes a tap again once the app comes back, even if a share never settled', async () => {
    const share = stubShare(() => new Promise<void>(() => {}))
    const { result } = renderHook(() => useFileDelivery(prepareBackup, vi.fn()))

    void result.current.exportData()
    await waitFor(() => expect(share).toHaveBeenCalledOnce())
    await leaveAndComeBack()
    void result.current.exportData()

    await waitFor(() => expect(share).toHaveBeenCalledTimes(2))
  })

  it('says it is preparing while the file is being made, and stops once it is ready', async () => {
    stubShare()
    let fileReady = (_file: File) => {}
    const prepareSlowly = () => new Promise<File>((resolve) => (fileReady = resolve))
    const { result } = renderHook(() => useFileDelivery(prepareSlowly, vi.fn()))

    expect(result.current.isPreparing).toBe(false)

    let delivery = Promise.resolve()
    act(() => {
      delivery = result.current.exportData()
    })
    expect(result.current.isPreparing).toBe(true)

    fileReady(backup)
    await act(() => delivery)

    expect(result.current.isPreparing).toBe(false)
  })

  it('reports a failure and forgets the kept file', async () => {
    const share = stubShare(expiredTap)
    const onFailure = vi.fn()
    const { result } = renderHook(() => useFileDelivery(prepareBackup, onFailure))

    await act(() => result.current.exportData())
    share.mockRejectedValue(new Error('share failed'))
    await act(() => result.current.shareAgain(backup))

    expect(onFailure).toHaveBeenCalledOnce()
    expect(result.current.fileAwaitingTap).toBeUndefined()
  })
})
