import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const TEST_KEY = 'phc_test_metrics_key_123'

describe('PostHog metrics helpers', () => {
  beforeEach(async () => {
    vi.resetModules()
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST
    delete process.env.VERCEL_ENV
    delete process.env.NODE_ENV
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests('paradisegymofficial.com')
  })

  afterEach(async () => {
    const { resetMetricsForTests } = await import('@/lib/metrics')
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    resetMetricsForTests()
    setPostHogHostnameForTests(null)
    vi.restoreAllMocks()
  })

  it('skips metrics on localhost / vercel.app preview hosts even when key is set', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    const {
      isMetricsEnabled,
      recordWebPageLoadMetric,
      exportMetrics,
      buildCounterMetric,
      setMetricsFetchForTests,
    } = await import('@/lib/metrics')
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setMetricsFetchForTests(fetchMock)

    for (const host of ['localhost', '127.0.0.1', 'paradise-gym.vercel.app']) {
      setPostHogHostnameForTests(host)
      expect(isMetricsEnabled()).toBe(false)
      expect(await recordWebPageLoadMetric('/harlingen')).toBe(false)
      expect(
        await exportMetrics([
          buildCounterMetric('app.api.requests', { route: '/api/x' }),
        ])
      ).toBe(false)
    }

    expect(fetchMock).not.toHaveBeenCalled()

    setPostHogHostnameForTests('www.paradisegymofficial.com')
    expect(isMetricsEnabled()).toBe(true)
  })

  it('no-ops cleanly when NEXT_PUBLIC_POSTHOG_KEY is unset (zero network)', async () => {
    const fetchMock = vi.fn()
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const {
      exportMetrics,
      recordApiRouteMetrics,
      recordWebPageLoadMetric,
      isMetricsEnabled,
      buildCounterMetric,
      setMetricsFetchForTests,
    } = await import('@/lib/metrics')

    setMetricsFetchForTests(fetchMock)

    expect(isMetricsEnabled()).toBe(false)
    expect(
      await exportMetrics([buildCounterMetric('app.api.requests', { route: '/api/x' })])
    ).toBe(false)
    await recordApiRouteMetrics('/api/tour-request', 200, 12)
    expect(await recordWebPageLoadMetric('/harlingen')).toBe(false)

    expect(fetchMock).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
    expect(consoleWarn).not.toHaveBeenCalled()
  })

  it('exports OTLP JSON to /i/v1/metrics with Bearer auth for all 3 standard metrics', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    process.env.VERCEL_ENV = 'production'

    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    const {
      getMetricsEndpoint,
      recordApiRouteMetrics,
      recordWebPageLoadMetric,
      setMetricsFetchForTests,
      setHardNavigationMetricSentForTests,
      METRIC_API_REQUESTS,
      METRIC_API_DURATION_MS,
      METRIC_WEB_PAGE_LOAD_MS,
    } = await import('@/lib/metrics')

    setMetricsFetchForTests(fetchMock)
    setHardNavigationMetricSentForTests(true)

    expect(getMetricsEndpoint()).toBe('https://us.i.posthog.com/i/v1/metrics')

    await recordApiRouteMetrics('/api/membership-request', 201, 42.5)
    expect(fetchMock).toHaveBeenCalledOnce()

    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://us.i.posthog.com/i/v1/metrics')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      Authorization: `Bearer ${TEST_KEY}`,
      'Content-Type': 'application/json',
    })

    const body = JSON.parse(init.body as string)
    const metrics = body.resourceMetrics[0].scopeMetrics[0].metrics
    const names = metrics.map((m: { name: string }) => m.name)
    expect(names).toEqual([METRIC_API_REQUESTS, METRIC_API_DURATION_MS])

    const counter = metrics.find((m: { name: string }) => m.name === METRIC_API_REQUESTS)
    const histogram = metrics.find((m: { name: string }) => m.name === METRIC_API_DURATION_MS)

    expect(counter.sum.isMonotonic).toBe(true)
    expect(counter.sum.aggregationTemporality).toBe(1)
    expect(counter.sum.dataPoints[0].asInt).toBe('1')
    expect(counter.sum.dataPoints[0].attributes).toEqual(
      expect.arrayContaining([
        { key: 'app', value: { stringValue: 'paradise-gym' } },
        { key: 'route', value: { stringValue: '/api/membership-request' } },
        { key: 'status_class', value: { stringValue: '2xx' } },
      ])
    )

    expect(histogram.unit).toBe('ms')
    expect(histogram.histogram.dataPoints[0].sum).toBe(42.5)
    expect(histogram.histogram.dataPoints[0].attributes).toEqual(
      expect.arrayContaining([
        { key: 'app', value: { stringValue: 'paradise-gym' } },
        { key: 'route', value: { stringValue: '/api/membership-request' } },
        { key: 'status_class', value: { stringValue: '2xx' } },
      ])
    )

    const serializedApi = JSON.stringify(body)
    expect(serializedApi).not.toMatch(/email|phone|@|956|\?/)

    fetchMock.mockClear()
    vi.spyOn(performance, 'now').mockReturnValueOnce(10).mockReturnValueOnce(25)
    const raf = vi
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb: FrameRequestCallback) => {
        cb(0)
        return 1
      })

    expect(await recordWebPageLoadMetric('/mcallen?token=secret')).toBe(true)
    expect(fetchMock).toHaveBeenCalledOnce()
    const pageInit = fetchMock.mock.calls[0][1]
    expect(pageInit.keepalive).toBe(true)
    const pageBody = JSON.parse(pageInit.body as string)
    const pageMetric = pageBody.resourceMetrics[0].scopeMetrics[0].metrics[0]
    expect(pageMetric.name).toBe(METRIC_WEB_PAGE_LOAD_MS)
    expect(pageMetric.histogram.dataPoints[0].attributes).toEqual(
      expect.arrayContaining([
        { key: 'app', value: { stringValue: 'paradise-gym' } },
        { key: 'pathname', value: { stringValue: '/mcallen' } },
      ])
    )
    expect(JSON.stringify(pageBody)).not.toContain('token=secret')
    expect(JSON.stringify(pageBody)).not.toContain('?')

    raf.mockRestore()
  })

  it('maps status codes to status_class and never attaches PII fields', async () => {
    const {
      statusClassFromCode,
      buildCounterMetric,
      buildHistogramMetric,
      buildExportMetricsPayload,
    } = await import('@/lib/metrics')

    expect(statusClassFromCode(204)).toBe('2xx')
    expect(statusClassFromCode(404)).toBe('4xx')
    expect(statusClassFromCode(500)).toBe('5xx')

    const payload = buildExportMetricsPayload([
      buildCounterMetric('app.api.requests', {
        route: '/api/tour-request',
        status_class: '4xx',
      }),
      buildHistogramMetric('app.api.duration_ms', 9, {
        route: '/api/tour-request',
        status_class: '4xx',
      }),
    ])

    const blob = JSON.stringify(payload)
    expect(blob).toContain('"status_class"')
    expect(blob).toContain('"paradise-gym"')
    expect(blob).not.toContain('"email"')
    expect(blob).not.toContain('"phone"')
    expect(blob).not.toContain('"message"')
    expect(blob).not.toContain('"notes"')
    expect(blob).not.toContain('user.')
    expect(blob).not.toContain('http.request.header')
  })

  it('skips web page_load metrics on excluded /admin and auth/private routes', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    const { recordWebPageLoadMetric, setMetricsFetchForTests } = await import(
      '@/lib/metrics'
    )
    setMetricsFetchForTests(fetchMock)

    for (const path of [
      '/admin',
      '/admin/settings',
      '/owner',
      '/auth/login',
      '/api/membership-request',
      '/directory',
      '/deleted',
    ]) {
      expect(await recordWebPageLoadMetric(path)).toBe(false)
    }
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('fails open when metrics export rejects or times out', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const fetchMock = vi.fn().mockRejectedValue(new Error('network down'))
    const {
      recordApiRouteMetrics,
      exportMetrics,
      buildCounterMetric,
      setMetricsFetchForTests,
      METRICS_FLUSH_TIMEOUT_MS,
    } = await import('@/lib/metrics')
    setMetricsFetchForTests(fetchMock)

    await expect(
      recordApiRouteMetrics('/api/tour-request', 200, 5)
    ).resolves.toBeUndefined()

    vi.useFakeTimers()
    const slowFetch = vi.fn(
      () =>
        new Promise(() => {
          /* never resolves */
        })
    )
    setMetricsFetchForTests(slowFetch)

    const pending = exportMetrics([
      buildCounterMetric('app.api.requests', {
        route: '/api/tour-request',
        status_class: '2xx',
      }),
    ])
    await vi.advanceTimersByTimeAsync(METRICS_FLUSH_TIMEOUT_MS)
    await expect(pending).resolves.toBe(true)
    vi.useRealTimers()
  })

  it('builds histogram bucket counts for PostHog default bounds', async () => {
    const { histogramBucketCounts, DEFAULT_HISTOGRAM_BOUNDS_MS } = await import(
      '@/lib/metrics'
    )
    const counts = histogramBucketCounts(42)
    expect(counts).toHaveLength(DEFAULT_HISTOGRAM_BOUNDS_MS.length + 1)
    expect(counts.reduce((sum, n) => sum + Number(n), 0)).toBe(1)
    // 42 <= 50 → index of bound 50
    const idx = DEFAULT_HISTOGRAM_BOUNDS_MS.indexOf(50)
    expect(counts[idx]).toBe('1')
  })
})

describe('withApiTrace metrics integration', () => {
  beforeEach(async () => {
    vi.resetModules()
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    setPostHogHostnameForTests('paradisegymofficial.com')
  })

  afterEach(async () => {
    const { resetMetricsForTests } = await import('@/lib/metrics')
    const { resetTracingForTests } = await import('@/lib/tracing')
    const { setPostHogHostnameForTests } = await import('@/lib/posthog')
    resetMetricsForTests()
    resetTracingForTests()
    setPostHogHostnameForTests(null)
    vi.restoreAllMocks()
  })

  it('emits API metrics from withApiTrace even when the tracer provider is unset', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = TEST_KEY
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })

    const { setMetricsFetchForTests } = await import('@/lib/metrics')
    setMetricsFetchForTests(fetchMock)

    const { withApiTrace, setTracerProviderForTests } = await import(
      '@/lib/tracing'
    )
    setTracerProviderForTests(null)

    const response = await withApiTrace('/api/tour-request', 'POST', async () =>
      Response.json({ ok: true }, { status: 200 })
    )

    expect(response.status).toBe(200)
    expect(fetchMock).toHaveBeenCalledOnce()
    const body = JSON.parse(fetchMock.mock.calls[0][1].body as string)
    const names = body.resourceMetrics[0].scopeMetrics[0].metrics.map(
      (m: { name: string }) => m.name
    )
    expect(names).toEqual(['app.api.requests', 'app.api.duration_ms'])
  })
})
