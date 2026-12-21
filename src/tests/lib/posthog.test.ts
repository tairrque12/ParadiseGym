import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TEST_KEY = 'phc_test_unit_key'

type CaptureCall = [string, Record<string, unknown>?]

function installPostHogStub() {
  const captures: CaptureCall[] = []
  const registers: Record<string, unknown>[] = []
  const calls = {
    stopSessionRecording: 0,
    opt_out_capturing: 0,
    opt_in_capturing: 0,
    startSessionRecording: 0,
  }
  let optedOut = false

  const posthog = {
    __loaded: true,
    init: vi.fn((key: string, config: Record<string, unknown>) => {
      posthog.__initKey = key
      posthog.__initConfig = config
    }),
    capture: vi.fn((event: string, properties?: Record<string, unknown>) => {
      captures.push([event, properties])
    }),
    register: vi.fn((props: Record<string, unknown>) => {
      registers.push(props)
    }),
    stopSessionRecording: vi.fn(() => {
      calls.stopSessionRecording += 1
    }),
    opt_out_capturing: vi.fn(() => {
      calls.opt_out_capturing += 1
      optedOut = true
    }),
    opt_in_capturing: vi.fn(() => {
      calls.opt_in_capturing += 1
      optedOut = false
    }),
    has_opted_out_capturing: vi.fn(() => optedOut),
    startSessionRecording: vi.fn(() => {
      calls.startSessionRecording += 1
    }),
    __initKey: undefined as string | undefined,
    __initConfig: undefined as Record<string, unknown> | undefined,
  }

  Object.defineProperty(window, 'posthog', {
    configurable: true,
    writable: true,
    value: posthog,
  })

  return { posthog, captures, registers, calls }
}

describe('posthog helpers', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv }
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST
    document.head.innerHTML = ''
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
    Reflect.deleteProperty(window, 'posthog')
    Reflect.deleteProperty(window, '__paradisePostHogInitialized')
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('no-ops cleanly when NEXT_PUBLIC_POSTHOG_KEY is unset', async () => {
    const { initPostHog, capturePostHogEvent, handlePostHogPathChange } =
      await import('@/lib/posthog')

    expect(initPostHog()).toBe(false)
    expect(document.querySelectorAll('script[data-paradise-posthog]')).toHaveLength(
      0
    )
    expect(window.posthog).toBeUndefined()

    expect(() => {
      capturePostHogEvent('tour_cta_click', { location: 'harlingen' })
      handlePostHogPathChange('/harlingen')
    }).not.toThrow()
  })

  it('no-ops when the key is only whitespace', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = '   '
    const { initPostHog, getPostHogKey } = await import('@/lib/posthog')
    expect(getPostHogKey()).toBeNull()
    expect(initPostHog()).toBe(false)
    expect(document.querySelectorAll('script[data-paradise-posthog]')).toHaveLength(
      0
    )
  })

  it('initializes with portfolio defaults when the key is set', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = `  ${TEST_KEY}  `
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST

    const { initPostHog, getPostHogHost, getPostHogKey } =
      await import('@/lib/posthog')

    expect(getPostHogKey()).toBe(TEST_KEY)
    expect(getPostHogHost()).toBe('https://us.i.posthog.com')
    expect(initPostHog()).toBe(true)

    const script = document.querySelector('script[data-paradise-posthog]')
    expect(script).toBeTruthy()
    expect(script?.getAttribute('src')).toContain('/static/array.js')
    expect(script?.getAttribute('src')).toContain('us-assets.i.posthog.com')

    // Official snippet queues init args on _i and method calls on the array.
    const queuedInit = (
      window.posthog as unknown as { _i: [string, Record<string, unknown>][] }
    )._i[0]
    expect(queuedInit[0]).toBe(TEST_KEY)
    expect(queuedInit[1]).toMatchObject({
      api_host: 'https://us.i.posthog.com',
      capture_pageview: false,
      autocapture: true,
      capture_heatmaps: true,
      session_recording: { maskAllInputs: true },
    })
    expect(typeof queuedInit[1].before_send).toBe('function')

    const registerCall = [...(window.posthog as unknown as unknown[])].find(
      (entry) =>
        Array.isArray(entry) &&
        entry[0] === 'register' &&
        (entry[1] as { app?: string })?.app === 'paradise-gym'
    )
    expect(registerCall).toBeTruthy()
  })

  it('uses NEXT_PUBLIC_POSTHOG_HOST when provided', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://eu.i.posthog.com'

    const { initPostHog, getPostHogHost } = await import('@/lib/posthog')
    expect(getPostHogHost()).toBe('https://eu.i.posthog.com')
    initPostHog()

    const queuedInit = (
      window.posthog as unknown as { _i: [string, Record<string, unknown>][] }
    )._i[0]
    expect(queuedInit[1].api_host).toBe('https://eu.i.posthog.com')
    const script = document.querySelector('script[data-paradise-posthog]')
    expect(script?.getAttribute('src')).toContain('eu-assets.i.posthog.com')
  })

  it('excludes /admin and /admin/* paths', async () => {
    const { isPostHogExcludedPath } = await import('@/lib/posthog')

    expect(isPostHogExcludedPath('/admin')).toBe(true)
    expect(isPostHogExcludedPath('/admin/')).toBe(true)
    expect(isPostHogExcludedPath('/admin/login')).toBe(true)
    expect(isPostHogExcludedPath('/admin/members/1')).toBe(true)
    expect(isPostHogExcludedPath('/')).toBe(false)
    expect(isPostHogExcludedPath('/harlingen')).toBe(false)
    expect(isPostHogExcludedPath('/mcallen')).toBe(false)
    expect(isPostHogExcludedPath('/gallery')).toBe(false)
    expect(isPostHogExcludedPath('/privacy')).toBe(false)
    expect(isPostHogExcludedPath('/administrator')).toBe(false)
    expect(isPostHogExcludedPath(undefined)).toBe(false)
    expect(isPostHogExcludedPath(null)).toBe(false)
  })

  it('before_send drops excluded window path and strips PII keys', async () => {
    const { filterPostHogBeforeSend } = await import('@/lib/posthog')

    window.history.replaceState({}, '', '/admin/dashboard')
    expect(
      filterPostHogBeforeSend({
        event: '$pageview',
        properties: { $pathname: '/harlingen', distinct_id: 'x' },
      })
    ).toBeNull()

    window.history.replaceState({}, '', '/harlingen')
    expect(
      filterPostHogBeforeSend({
        event: '$pageview',
        properties: { $pathname: '/admin/users', distinct_id: 'x' },
      })
    ).toBeNull()

    const cleaned = filterPostHogBeforeSend({
      event: 'tour_form_submit',
      properties: {
        location: 'harlingen',
        email: 'visitor@example.com',
        phone: '555-0100',
        name: 'Alex',
        message: 'hello',
        notes: 'private',
        placement: 'hero',
      },
    })

    expect(cleaned).toEqual({
      event: 'tour_form_submit',
      properties: {
        location: 'harlingen',
        placement: 'hero',
      },
    })
  })

  it('captures SPA $pageview on allowed routes and opts out on /admin', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const stub = installPostHogStub()
    const { initPostHog, handlePostHogPathChange } = await import('@/lib/posthog')

    initPostHog()
    handlePostHogPathChange('/harlingen')
    handlePostHogPathChange('/privacy')
    handlePostHogPathChange('/admin')
    handlePostHogPathChange('/admin/settings')
    handlePostHogPathChange('/gallery')

    expect(stub.captures).toEqual([
      ['$pageview', { $pathname: '/harlingen' }],
      ['$pageview', { $pathname: '/privacy' }],
      ['$pageview', { $pathname: '/gallery' }],
    ])
    expect(stub.calls.stopSessionRecording).toBe(2)
    expect(stub.calls.opt_out_capturing).toBe(2)
    expect(stub.calls.opt_in_capturing).toBeGreaterThanOrEqual(1)
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: 'paradise-gym' })
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
    })
  })

  it('forwards conversion events only when initialized and not on /admin', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const stub = installPostHogStub()
    const { initPostHog, capturePostHogEvent } = await import('@/lib/posthog')

    initPostHog()
    window.history.replaceState({}, '', '/mcallen')
    capturePostHogEvent('join_online_click', {
      location: 'mcallen',
      placement: 'header',
    })

    window.history.replaceState({}, '', '/admin')
    capturePostHogEvent('plan_click', {
      plan: 'Month to Month',
      location: 'mcallen',
    })

    expect(stub.captures).toEqual([
      ['join_online_click', { location: 'mcallen', placement: 'header' }],
    ])
  })
})

describe('analytics.ts PostHog forwarding', () => {
  const originalEnv = { ...process.env }

  beforeEach(() => {
    vi.resetModules()
    process.env = { ...originalEnv }
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    window.history.replaceState({}, '', '/harlingen')
    Reflect.deleteProperty(window, 'posthog')
    Reflect.deleteProperty(window, '__paradisePostHogInitialized')
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
    vi.doUnmock('@vercel/analytics')
  })

  it('forwards non-PII conversion events to PostHog alongside Vercel Analytics', async () => {
    const track = vi.fn()
    vi.doMock('@vercel/analytics', () => ({ track }))

    const stub = installPostHogStub()
    const { initPostHog } = await import('@/lib/posthog')
    initPostHog()

    const {
      trackTourCtaClick,
      trackTourFormSubmit,
      trackJoinOnlineClick,
      trackPlanClick,
      trackPhoneClick,
      trackAnnouncementBarClick,
    } = await import('@/lib/analytics')

    trackTourCtaClick({ location: 'harlingen', placement: 'hero' })
    trackTourFormSubmit({ location: 'harlingen' })
    trackJoinOnlineClick({ location: 'harlingen', placement: 'header' })
    trackPlanClick({ plan: '12 Month Contract', location: 'harlingen' })
    trackPhoneClick({ location: 'harlingen', placement: 'footer' })
    trackAnnouncementBarClick()

    expect(track).toHaveBeenCalledTimes(6)
    expect(stub.captures).toEqual([
      ['tour_cta_click', { location: 'harlingen', placement: 'hero' }],
      ['tour_form_submit', { location: 'harlingen' }],
      ['join_online_click', { location: 'harlingen', placement: 'header' }],
      ['plan_click', { plan: '12 Month Contract', location: 'harlingen' }],
      ['phone_click', { location: 'harlingen', placement: 'footer' }],
      ['announcement_bar_click', { location: 'mcallen' }],
    ])

    const serialized = JSON.stringify(stub.captures)
    expect(serialized).not.toMatch(/@example\.com/)
    expect(serialized).not.toContain('Alex')
    expect(serialized).not.toContain('555-0100')
  })
})
