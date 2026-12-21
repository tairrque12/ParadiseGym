import '@/tests/mocks/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { PostHogAnalytics } from '@/components/posthog-analytics'

const usePathname = vi.hoisted(() => vi.fn(() => '/harlingen'))
const initPostHog = vi.hoisted(() => vi.fn(() => true))
const handlePostHogPathChange = vi.hoisted(() => vi.fn())
const recordWebPageLoadMetric = vi.hoisted(() => vi.fn(async () => true))

vi.mock('next/navigation', () => ({ usePathname }))

vi.mock('@/lib/posthog', () => ({
  initPostHog,
  handlePostHogPathChange,
}))

vi.mock('@/lib/metrics', () => ({
  recordWebPageLoadMetric,
}))

describe('PostHogAnalytics page_load deferral', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    usePathname.mockReturnValue('/harlingen')
    initPostHog.mockClear()
    handlePostHogPathChange.mockClear()
    recordWebPageLoadMetric.mockClear()
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'complete',
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('defers app.web.page_load_ms behind setTimeout(0) and cleans up on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout')
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout')

    const { unmount } = render(<PostHogAnalytics />)

    expect(initPostHog).toHaveBeenCalledOnce()
    expect(handlePostHogPathChange).toHaveBeenCalledWith('/harlingen')
    expect(recordWebPageLoadMetric).not.toHaveBeenCalled()
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 0)

    vi.runAllTimers()
    expect(recordWebPageLoadMetric).toHaveBeenCalledWith('/harlingen')

    unmount()
    expect(clearTimeoutSpy).toHaveBeenCalled()
  })

  it('waits for window load before the deferred duration read when document is loading', () => {
    Object.defineProperty(document, 'readyState', {
      configurable: true,
      get: () => 'loading',
    })

    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')

    const { unmount } = render(<PostHogAnalytics />)

    expect(recordWebPageLoadMetric).not.toHaveBeenCalled()
    expect(addSpy).toHaveBeenCalledWith('load', expect.any(Function))

    const loadHandler = addSpy.mock.calls.find((call) => call[0] === 'load')?.[1] as
      | EventListener
      | undefined
    expect(loadHandler).toBeTypeOf('function')
    loadHandler?.(new Event('load'))

    expect(recordWebPageLoadMetric).not.toHaveBeenCalled()
    vi.runAllTimers()
    expect(recordWebPageLoadMetric).toHaveBeenCalledWith('/harlingen')

    unmount()
    expect(removeSpy).toHaveBeenCalledWith('load', loadHandler)
  })

  it('keeps /admin out of pageview handling via pathname effect', () => {
    usePathname.mockReturnValue('/admin')
    render(<PostHogAnalytics />)
    expect(handlePostHogPathChange).toHaveBeenCalledWith('/admin')
  })
})
