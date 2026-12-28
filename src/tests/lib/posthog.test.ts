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
  const PRODUCTION_HOST = 'paradisegymofficial.com'

  beforeEach(async () => {
    vi.resetModules()
    process.env = { ...originalEnv }
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST
    document.head.innerHTML = ''
    document.body.innerHTML = ''
    window.history.replaceState({}, '', '/')
    Reflect.deleteProperty(window, 'posthog')
    Reflect.deleteProperty(window, '__paradisePostHogInitialized')
    window.sessionStorage.clear()
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests(PRODUCTION_HOST)
  })

  afterEach(async () => {
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests(null)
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

  it('skips capture and init on localhost, 127.0.0.1, and *.vercel.app even with a key', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const {
      initPostHog,
      capturePostHogEvent,
      isPostHogCaptureHost,
      setPostHogHostnameForTests,
      filterPostHogBeforeSend,
    } = await import('@/lib/posthog')

    for (const host of [
      'localhost',
      '127.0.0.1',
      'paradise-gym-ebon.vercel.app',
      'preview.vercel.app',
    ]) {
      setPostHogHostnameForTests(host)
      expect(isPostHogCaptureHost(host)).toBe(false)
      expect(initPostHog()).toBe(false)
      capturePostHogEvent('plan_click', { location: 'harlingen', plan: 'x' })
      expect(
        filterPostHogBeforeSend({
          event: '$pageview',
          properties: { $pathname: '/' },
        })
      ).toBeNull()
    }

    expect(window.posthog).toBeUndefined()
    expect(document.querySelectorAll('script[data-paradise-posthog]')).toHaveLength(
      0
    )

    setPostHogHostnameForTests(PRODUCTION_HOST)
    expect(isPostHogCaptureHost(PRODUCTION_HOST)).toBe(true)
    expect(isPostHogCaptureHost('www.paradisegymofficial.com')).toBe(true)
  })

  it('stamps app via register + before_send so the first events never miss app', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const stub = installPostHogStub()
    const { initPostHog, filterPostHogBeforeSend } = await import('@/lib/posthog')

    expect(initPostHog()).toBe(true)
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: 'paradise-gym' })
    expect(stub.posthog.__initConfig?.before_send).toBe(filterPostHogBeforeSend)

    // Simulate an early SDK event that might race ahead of register persistence.
    const early = filterPostHogBeforeSend({
      event: '$opt_in',
      properties: { distinct_id: 'anon' },
    })
    expect(early?.properties?.app).toBe('paradise-gym')

    const pageview = filterPostHogBeforeSend({
      event: '$pageview',
      properties: { $pathname: '/harlingen' },
    })
    expect(pageview?.properties?.app).toBe('paradise-gym')

    const exception = filterPostHogBeforeSend({
      event: '$exception',
      properties: {
        $pathname: '/harlingen',
        $exception_message: 'boom',
      },
    })
    expect(exception?.properties?.app).toBe('paradise-gym')
  })

  it('initializes with portfolio defaults when the key is set on a production host', async () => {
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
      capture_pageleave: true,
      autocapture: true,
      capture_heatmaps: true,
      capture_exceptions: true,
      session_recording: { maskAllInputs: true },
    })
    expect(queuedInit[1].session_recording).not.toHaveProperty('sampleRate')
    expect(queuedInit[1].session_recording).not.toHaveProperty('maskTextSelector')
    expect(typeof queuedInit[1].before_send).toBe('function')

    const registerCall = [...(window.posthog as unknown as unknown[])].find(
      (entry) =>
        Array.isArray(entry) &&
        entry[0] === 'register' &&
        (entry[1] as { app?: string })?.app === 'paradise-gym'
    )
    expect(registerCall).toBeTruthy()
  })

  it('passes capture_exceptions: true alongside env gating, masking, and app register', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://us.i.posthog.com'

    const stub = installPostHogStub()
    const { initPostHog, filterPostHogBeforeSend } = await import('@/lib/posthog')

    expect(initPostHog()).toBe(true)
    expect(stub.posthog.init).toHaveBeenCalledWith(
      TEST_KEY,
      expect.objectContaining({
        api_host: 'https://us.i.posthog.com',
        capture_pageleave: true,
        capture_exceptions: true,
        session_recording: {
          maskAllInputs: true,
        },
        before_send: filterPostHogBeforeSend,
      })
    )
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: 'paradise-gym' })
  })

  it('samples replay in when Math.random() < 0.4 and persists the decision', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    vi.spyOn(Math, 'random').mockReturnValue(0.399)
    const stub = installPostHogStub()
    const { initPostHog, REPLAY_SAMPLE_STORAGE_KEY } =
      await import('@/lib/posthog')

    expect(initPostHog()).toBe(true)
    expect(stub.posthog.__initConfig?.disable_session_recording).toBe(false)
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
    })
    expect(window.sessionStorage.getItem(REPLAY_SAMPLE_STORAGE_KEY)).toBe('1')
  })

  it('samples replay out when Math.random() >= 0.4 and persists the decision', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    vi.spyOn(Math, 'random').mockReturnValue(0.4)
    const stub = installPostHogStub()
    const { initPostHog, REPLAY_SAMPLE_STORAGE_KEY } =
      await import('@/lib/posthog')

    expect(initPostHog()).toBe(true)
    expect(stub.posthog.__initConfig?.disable_session_recording).toBe(true)
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
    })
    expect(window.sessionStorage.getItem(REPLAY_SAMPLE_STORAGE_KEY)).toBe('0')
  })

  it('reuses the stored replay sample decision across re-inits without re-rolling', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.1)
    const firstStub = installPostHogStub()
    const first = await import('@/lib/posthog')

    expect(first.initPostHog()).toBe(true)
    expect(firstStub.posthog.__initConfig?.disable_session_recording).toBe(false)
    expect(
      window.sessionStorage.getItem(first.REPLAY_SAMPLE_STORAGE_KEY)
    ).toBe('1')
    expect(random).toHaveBeenCalledTimes(1)

    vi.resetModules()
    Reflect.deleteProperty(window, 'posthog')
    Reflect.deleteProperty(window, '__paradisePostHogInitialized')
    random.mockReturnValue(0.99)
    random.mockClear()
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests(PRODUCTION_HOST)

    const secondStub = installPostHogStub()
    const second = await import('@/lib/posthog')
    expect(second.initPostHog()).toBe(true)
    expect(secondStub.posthog.__initConfig?.disable_session_recording).toBe(
      false
    )
    expect(
      window.sessionStorage.getItem(second.REPLAY_SAMPLE_STORAGE_KEY)
    ).toBe('1')
    expect(random).not.toHaveBeenCalled()
  })

  it('does not throw from initPostHog when sessionStorage access fails', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    vi.spyOn(Math, 'random').mockReturnValue(0.2)
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('sessionStorage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('sessionStorage blocked')
    })
    const stub = installPostHogStub()
    const { initPostHog } = await import('@/lib/posthog')

    expect(() => initPostHog()).not.toThrow()
    expect(initPostHog()).toBe(true)
    expect(stub.posthog.__initConfig?.disable_session_recording).toBe(false)
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
    })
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

  it('excludes private roots and their nested paths', async () => {
    const { isPostHogExcludedPath, POSTHOG_EXCLUDED_ROOTS } =
      await import('@/lib/posthog')

    expect([...POSTHOG_EXCLUDED_ROOTS].sort()).toEqual(
      ['/admin', '/api', '/auth', '/deleted', '/directory', '/owner'].sort()
    )

    for (const root of [
      '/admin',
      '/owner',
      '/deleted',
      '/directory',
      '/auth',
      '/api',
    ]) {
      expect(isPostHogExcludedPath(root)).toBe(true)
      expect(isPostHogExcludedPath(`${root}/`)).toBe(true)
      expect(isPostHogExcludedPath(`${root}/nested`)).toBe(true)
    }

    expect(isPostHogExcludedPath('/')).toBe(false)
    expect(isPostHogExcludedPath('/harlingen')).toBe(false)
    expect(isPostHogExcludedPath('/mcallen')).toBe(false)
    expect(isPostHogExcludedPath('/gallery')).toBe(false)
    expect(isPostHogExcludedPath('/privacy')).toBe(false)
    expect(isPostHogExcludedPath('/administrator')).toBe(false)
    expect(isPostHogExcludedPath('/authorize')).toBe(false)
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
        app: 'paradise-gym',
      },
    })
  })

  it('before_send drops $pageleave on excluded routes and scrubs URLs on public routes', async () => {
    const { filterPostHogBeforeSend } = await import('@/lib/posthog')

    window.history.replaceState({}, '', '/harlingen')

    for (const pathname of [
      '/admin',
      '/owner',
      '/deleted',
      '/directory',
      '/auth',
      '/api/contact',
    ]) {
      expect(
        filterPostHogBeforeSend({
          event: '$pageleave',
          properties: {
            $pathname: pathname,
            $current_url: `https://paradise-gym.example${pathname}?token=abc`,
          },
        }),
        `expected $pageleave drop for ${pathname}`
      ).toBeNull()
    }

    window.history.replaceState({}, '', '/admin/dashboard')
    expect(
      filterPostHogBeforeSend({
        event: '$pageleave',
        properties: {
          $pathname: '/harlingen',
          $current_url: 'https://paradise-gym.example/harlingen',
        },
      })
    ).toBeNull()

    window.history.replaceState({}, '', '/harlingen')
    const kept = filterPostHogBeforeSend({
      event: '$pageleave',
      properties: {
        $pathname: '/harlingen',
        $current_url:
          'https://paradise-gym.example/harlingen?email=visitor@example.com&client_secret=sec_abc#form',
        $referrer: 'https://example.com/ref?token=abc#x',
        email: 'visitor@example.com',
        phone: '555-0100',
        name: 'Alex',
        safe: true,
      },
    })

    expect(kept).toEqual({
      event: '$pageleave',
      properties: {
        $pathname: '/harlingen',
        $current_url: 'https://paradise-gym.example/harlingen',
        $referrer: 'https://example.com/ref',
        safe: true,
        app: 'paradise-gym',
      },
    })
  })

  it('before_send drops $exception events on excluded private routes', async () => {
    const { filterPostHogBeforeSend } = await import('@/lib/posthog')

    window.history.replaceState({}, '', '/harlingen')

    for (const pathname of [
      '/admin',
      '/admin/settings',
      '/owner',
      '/owner/ledger',
      '/deleted',
      '/deleted/books',
      '/directory',
      '/directory/members',
      '/auth',
      '/auth/callback',
      '/api',
      '/api/contact',
    ]) {
      expect(
        filterPostHogBeforeSend({
          event: '$exception',
          properties: { $pathname: pathname },
        }),
        `expected drop for ${pathname}`
      ).toBeNull()
    }

    expect(
      filterPostHogBeforeSend({
        event: '$exception',
        properties: {
          $current_url:
            'https://paradise-gym.example/api/checkout?client_secret=sec_abc',
        },
      })
    ).toBeNull()
  })

  it('before_send keeps public $exception events and scrubs URLs, PII, and Stripe params', async () => {
    const {
      filterPostHogBeforeSend,
      scrubExceptionMessageText,
      scrubExceptionList,
      stripUrlQueryAndHash,
    } = await import('@/lib/posthog')

    window.history.replaceState({}, '', '/harlingen')

    expect(
      stripUrlQueryAndHash(
        'https://paradise-gym.example/harlingen?email=a@b.com&client_secret=sec#x'
      )
    ).toBe('https://paradise-gym.example/harlingen')

    const dirtyValue =
      'Checkout failed for visitor@example.com (555-123-4567) at https://paradise-gym.example/join?client_secret=sec_live_abc&payment_intent=pi_123#step client_secret=sec_live_abc'
    const scrubbedValue = scrubExceptionMessageText(dirtyValue)
    expect(scrubbedValue).toContain('[redacted-email]')
    expect(scrubbedValue).toContain('[redacted-phone]')
    expect(scrubbedValue).toContain('[redacted-stripe]')
    expect(scrubbedValue).not.toContain('visitor@example.com')
    expect(scrubbedValue).not.toContain('555-123-4567')
    expect(scrubbedValue).not.toContain('client_secret')
    expect(scrubbedValue).not.toContain('?')
    expect(scrubbedValue).not.toContain('#step')

    expect(
      scrubExceptionList([
        {
          type: 'Error',
          value: dirtyValue,
          stacktrace: {
            frames: [
              {
                filename:
                  'https://paradise-gym.example/app.js?token=abc&client_secret=sec#1',
                abs_path:
                  'https://paradise-gym.example/join?email=visitor@example.com',
                url: 'https://paradise-gym.example/bundle.js?v=9#L10',
                function: 'submitJoin',
              },
            ],
          },
        },
      ])
    ).toEqual([
      {
        type: 'Error',
        value: scrubbedValue,
        stacktrace: {
          frames: [
            {
              filename: 'https://paradise-gym.example/app.js',
              abs_path: 'https://paradise-gym.example/join',
              url: 'https://paradise-gym.example/bundle.js',
              function: 'submitJoin',
            },
          ],
        },
      },
    ])

    const result = filterPostHogBeforeSend({
      event: '$exception',
      properties: {
        $pathname: '/harlingen',
        $current_url:
          'https://paradise-gym.example/harlingen?email=visitor@example.com&client_secret=sec_abc#form',
        $referrer: 'https://example.com/ref?token=abc#x',
        email: 'visitor@example.com',
        phone: '555-0100',
        name: 'Alex',
        message: 'help',
        notes: 'private',
        $exception_message: dirtyValue,
        $exception_list: [
          {
            type: 'Error',
            value: dirtyValue,
            stacktrace: {
              frames: [
                {
                  filename:
                    'https://paradise-gym.example/app.js?token=abc#1',
                  abs_path:
                    'https://paradise-gym.example/join?payment_intent=pi_123',
                },
              ],
            },
          },
        ],
        safe: true,
      },
    })

    expect(result).toBeTruthy()
    expect(result?.event).toBe('$exception')
    expect(result?.properties).toMatchObject({
      $pathname: '/harlingen',
      $current_url: 'https://paradise-gym.example/harlingen',
      $referrer: 'https://example.com/ref',
      $exception_message: scrubbedValue,
      safe: true,
      app: 'paradise-gym',
    })
    expect(result?.properties?.email).toBeUndefined()
    expect(result?.properties?.phone).toBeUndefined()
    expect(result?.properties?.name).toBeUndefined()
    expect(result?.properties?.$exception_list).toEqual([
      {
        type: 'Error',
        value: scrubbedValue,
        stacktrace: {
          frames: [
            {
              filename: 'https://paradise-gym.example/app.js',
              abs_path: 'https://paradise-gym.example/join',
            },
          ],
        },
      },
    ])

    const serialized = JSON.stringify(result?.properties)
    expect(serialized).not.toMatch(/visitor@example\.com/)
    expect(serialized).not.toContain('555-123-4567')
    expect(serialized).not.toContain('555-0100')
    expect(serialized).not.toContain('Alex')
    expect(serialized).not.toMatch(/\?email=/)
    expect(serialized).not.toMatch(/\?token=/)
    expect(serialized).not.toMatch(/client_secret/)
    expect(serialized).not.toMatch(/payment_intent/)
    expect(serialized).not.toContain('#form')
    expect(serialized).not.toContain('#1')
  })

  it('captures SPA $pageview on allowed routes and opts out on excluded roots', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const stub = installPostHogStub()
    const { initPostHog, handlePostHogPathChange } = await import('@/lib/posthog')

    initPostHog()
    handlePostHogPathChange('/harlingen')
    handlePostHogPathChange('/privacy')
    handlePostHogPathChange('/admin')
    handlePostHogPathChange('/admin/settings')
    handlePostHogPathChange('/owner')
    handlePostHogPathChange('/api/contact')
    handlePostHogPathChange('/gallery')

    expect(stub.captures).toEqual([
      ['$pageview', { $pathname: '/harlingen' }],
      ['$pageview', { $pathname: '/privacy' }],
      ['$pageview', { $pathname: '/gallery' }],
    ])
    expect(stub.calls.stopSessionRecording).toBe(4)
    expect(stub.calls.opt_out_capturing).toBe(4)
    expect(stub.calls.opt_in_capturing).toBeGreaterThanOrEqual(1)
    expect(stub.posthog.register).toHaveBeenCalledWith({ app: 'paradise-gym' })
    expect(stub.posthog.__initConfig?.session_recording).toEqual({
      maskAllInputs: true,
    })
    expect(stub.posthog.__initConfig?.session_recording).not.toHaveProperty(
      'sampleRate'
    )
    expect(stub.posthog.__initConfig?.session_recording).not.toHaveProperty(
      'maskTextSelector'
    )
    expect(stub.posthog.__initConfig?.capture_exceptions).toBe(true)
    expect(stub.posthog.__initConfig?.capture_pageleave).toBe(true)
  })

  it('forwards conversion events only when initialized and not on excluded paths', async () => {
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

  beforeEach(async () => {
    vi.resetModules()
    process.env = { ...originalEnv }
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    window.history.replaceState({}, '', '/harlingen')
    Reflect.deleteProperty(window, 'posthog')
    Reflect.deleteProperty(window, '__paradisePostHogInitialized')
    window.sessionStorage.clear()
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests('paradisegymofficial.com')
  })

  afterEach(async () => {
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests(null)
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
      trackTourRequestSubmitted,
      trackMembershipRequestSubmitted,
      trackLocationSelected,
      trackJoinOnlineClick,
      trackPlanClick,
      trackPlanPickerResult,
      trackPhoneClick,
      trackDirectionsClick,
      trackSocialClick,
      trackAnnouncementBarClick,
    } = await import('@/lib/analytics')

    trackTourCtaClick({ location: 'harlingen', placement: 'hero' })
    trackTourRequestSubmitted({ location: 'harlingen' })
    trackMembershipRequestSubmitted({ location: 'mcallen' })
    trackLocationSelected({ location: 'harlingen', source: 'chooser_door' })
    trackJoinOnlineClick({ location: 'harlingen', source: 'header' })
    trackPlanClick({
      plan: '12 Month Contract',
      location: 'harlingen',
      source: 'pricing_card',
    })
    trackPlanPickerResult({
      plan: 'Week Pass',
      location: 'harlingen',
      stay: 'week',
      pay: 'none',
    })
    trackPhoneClick({ location: 'harlingen', source: 'footer' })
    trackDirectionsClick({
      location: 'harlingen',
      source: 'directions_button',
    })
    trackSocialClick({ network: 'instagram' })
    trackAnnouncementBarClick()

    expect(track).toHaveBeenCalledTimes(11)
    expect(stub.captures).toEqual([
      ['tour_cta_click', { location: 'harlingen', placement: 'hero' }],
      ['tour_request_submitted', { location: 'harlingen' }],
      ['membership_request_submitted', { location: 'mcallen' }],
      ['location_selected', { location: 'harlingen', source: 'chooser_door' }],
      ['join_online_click', { location: 'harlingen', source: 'header', placement: 'header' }],
      [
        'plan_click',
        { plan: '12 Month Contract', location: 'harlingen', source: 'pricing_card' },
      ],
      [
        'plan_picker_result',
        {
          plan: 'Week Pass',
          location: 'harlingen',
          stay: 'week',
          pay: 'none',
          source: 'picker',
        },
      ],
      [
        'phone_click',
        { location: 'harlingen', source: 'footer', placement: 'footer' },
      ],
      [
        'directions_click',
        { location: 'harlingen', source: 'directions_button' },
      ],
      ['social_click', { network: 'instagram' }],
      ['announcement_bar_click', { location: 'mcallen' }],
    ])

    const serialized = JSON.stringify(stub.captures)
    expect(serialized).not.toMatch(/@example\.com/)
    expect(serialized).not.toContain('Alex')
    expect(serialized).not.toContain('555-0100')
    for (const [, props] of stub.captures) {
      expect(props).not.toHaveProperty('email')
      expect(props).not.toHaveProperty('phone')
      expect(props).not.toHaveProperty('name')
      expect(props).not.toHaveProperty('message')
      expect(props).not.toHaveProperty('notes')
    }
  })
})
