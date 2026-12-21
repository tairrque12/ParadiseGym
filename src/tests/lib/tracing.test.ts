import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resourceFromAttributes } from '@opentelemetry/resources'
import {
  BasicTracerProvider,
  InMemorySpanExporter,
  SimpleSpanProcessor,
} from '@opentelemetry/sdk-trace-base'
import {
  ATTR_SERVICE_NAME,
  SEMRESATTRS_DEPLOYMENT_ENVIRONMENT,
} from '@opentelemetry/semantic-conventions'

const TEST_KEY = 'phc_test_tracing_key_123'

const otlpConstructorMock = vi.hoisted(() =>
  vi.fn().mockImplementation(function MockOTLPTraceExporter(
    this: {
      url?: string
      headers?: Record<string, string>
      export: ReturnType<typeof vi.fn>
      shutdown: ReturnType<typeof vi.fn>
      forceFlush: ReturnType<typeof vi.fn>
    },
    options: { url?: string; headers?: Record<string, string> }
  ) {
    this.url = options.url
    this.headers = options.headers
    this.export = vi.fn((_spans: unknown, resultCallback: (result: { code: number }) => void) => {
      resultCallback({ code: 0 })
    })
    this.shutdown = vi.fn().mockResolvedValue(undefined)
    this.forceFlush = vi.fn().mockResolvedValue(undefined)
  })
)

vi.mock('@opentelemetry/exporter-trace-otlp-proto', () => ({
  OTLPTraceExporter: otlpConstructorMock,
}))

describe('tracing helpers', () => {
  beforeEach(() => {
    vi.resetModules()
    otlpConstructorMock.mockClear()
    delete process.env.NEXT_PUBLIC_POSTHOG_KEY
    delete process.env.NEXT_PUBLIC_POSTHOG_HOST
    delete process.env.VERCEL_ENV
    delete process.env.NODE_ENV
  })

  afterEach(async () => {
    const { resetTracingForTests } = await import('@/lib/tracing')
    resetTracingForTests()
    vi.restoreAllMocks()
  })

  it('no-ops cleanly when NEXT_PUBLIC_POSTHOG_KEY is unset (zero exporter calls)', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const {
      registerTracing,
      withApiTrace,
      isTracingEnabled,
      getTracerProvider,
    } = await import('@/lib/tracing')

    expect(isTracingEnabled()).toBe(false)
    expect(registerTracing()).toBe(false)
    expect(getTracerProvider()).toBeNull()
    expect(otlpConstructorMock).not.toHaveBeenCalled()

    const response = await withApiTrace('/api/tour-request', 'POST', async () =>
      Response.json({ ok: true }, { status: 200 })
    )

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ ok: true })
    expect(otlpConstructorMock).not.toHaveBeenCalled()
    expect(consoleError).not.toHaveBeenCalled()
    expect(consoleWarn).not.toHaveBeenCalled()
  })

  it('registers OTLP exporter with PostHog US traces endpoint, Bearer auth, and resource attrs', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_KEY = `  ${TEST_KEY}  `
    process.env.VERCEL_ENV = 'production'

    const {
      registerTracing,
      getTracesEndpoint,
      getTracerProvider,
      getTracingResourceAttributes,
      TRACING_SERVICE_NAME,
    } = await import('@/lib/tracing')

    expect(getTracesEndpoint()).toBe('https://us.i.posthog.com/i/v1/traces')
    expect(getTracingResourceAttributes()).toEqual({
      [ATTR_SERVICE_NAME]: TRACING_SERVICE_NAME,
      [SEMRESATTRS_DEPLOYMENT_ENVIRONMENT]: 'production',
    })
    expect(registerTracing()).toBe(true)
    expect(getTracerProvider()).not.toBeNull()

    expect(otlpConstructorMock).toHaveBeenCalledOnce()
    const options = otlpConstructorMock.mock.calls[0][0] as {
      url: string
      headers: Record<string, string>
    }
    expect(options.url).toBe('https://us.i.posthog.com/i/v1/traces')
    expect(options.headers).toEqual({
      Authorization: `Bearer ${TEST_KEY}`,
    })
  })

  it('builds traces endpoint from NEXT_PUBLIC_POSTHOG_HOST without trailing slash issues', async () => {
    process.env.NEXT_PUBLIC_POSTHOG_HOST = 'https://eu.i.posthog.com/'
    const { getTracesEndpoint } = await import('@/lib/tracing')
    expect(getTracesEndpoint()).toBe('https://eu.i.posthog.com/i/v1/traces')
  })

  it('records only allowed non-PII span attributes on success', async () => {
    const memoryExporter = new InMemorySpanExporter()
    const testProvider = new BasicTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'paradise-gym',
      }),
      spanProcessors: [new SimpleSpanProcessor(memoryExporter)],
    })

    const { setTracerProviderForTests, withApiTrace, ALLOWED_SPAN_ATTRIBUTES } =
      await import('@/lib/tracing')
    setTracerProviderForTests(testProvider)

    const forceFlushSpy = vi
      .spyOn(testProvider, 'forceFlush')
      .mockResolvedValue(undefined)

    const response = await withApiTrace(
      '/api/membership-request',
      'POST',
      async () => Response.json({ success: true }, { status: 201 })
    )

    expect(response.status).toBe(201)
    expect(forceFlushSpy).toHaveBeenCalledOnce()

    const spans = memoryExporter.getFinishedSpans()
    expect(spans).toHaveLength(1)
    expect(spans[0].name).toBe('POST /api/membership-request')

    const attrs = spans[0].attributes
    expect(attrs).toEqual({
      'http.route': '/api/membership-request',
      'http.request.method': 'POST',
      'http.response.status_code': 201,
    })

    for (const key of Object.keys(attrs)) {
      expect(ALLOWED_SPAN_ATTRIBUTES).toContain(key)
    }

    expect(attrs).not.toHaveProperty('http.url')
    expect(attrs).not.toHaveProperty('http.target')
    expect(attrs).not.toHaveProperty('email')
    expect(attrs).not.toHaveProperty('user.email')
    expect(JSON.stringify(attrs)).not.toMatch(/@|phone|956|query/i)
  })

  it('records error.type only (never raw exception messages that may contain PII)', async () => {
    const memoryExporter = new InMemorySpanExporter()
    const testProvider = new BasicTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'paradise-gym',
      }),
      spanProcessors: [new SimpleSpanProcessor(memoryExporter)],
    })

    const { setTracerProviderForTests, withApiTrace } = await import(
      '@/lib/tracing'
    )
    setTracerProviderForTests(testProvider)
    vi.spyOn(testProvider, 'forceFlush').mockResolvedValue(undefined)

    await expect(
      withApiTrace('/api/tour-request', 'POST', async () => {
        throw new TypeError(
          'Failed for user email=secret@example.com phone=956-555-0100'
        )
      })
    ).rejects.toThrow(/secret@example.com/)

    const spans = memoryExporter.getFinishedSpans()
    expect(spans).toHaveLength(1)

    const attrs = spans[0].attributes
    expect(attrs).toEqual({
      'http.route': '/api/tour-request',
      'http.request.method': 'POST',
      'error.type': 'TypeError',
    })

    const serialized = JSON.stringify({
      attributes: attrs,
      events: spans[0].events,
      status: spans[0].status,
    })
    expect(serialized).not.toContain('secret@example.com')
    expect(serialized).not.toContain('956-555-0100')
    expect(serialized).not.toContain('email=')
  })

  it('calls forceFlush before returning and fails open when flush rejects', async () => {
    const memoryExporter = new InMemorySpanExporter()
    const testProvider = new BasicTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'paradise-gym',
      }),
      spanProcessors: [new SimpleSpanProcessor(memoryExporter)],
    })

    const { setTracerProviderForTests, withApiTrace } = await import(
      '@/lib/tracing'
    )
    setTracerProviderForTests(testProvider)

    const forceFlushSpy = vi
      .spyOn(testProvider, 'forceFlush')
      .mockRejectedValue(new Error('PostHog ingest unreachable'))

    const response = await withApiTrace('/api/tour-request', 'POST', async () =>
      Response.json({ success: true }, { status: 200 })
    )

    expect(forceFlushSpy).toHaveBeenCalledOnce()
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ success: true })
  })

  it('fails open when forceFlush times out (never delays the response beyond the race)', async () => {
    vi.useFakeTimers()

    const memoryExporter = new InMemorySpanExporter()
    const testProvider = new BasicTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'paradise-gym',
      }),
      spanProcessors: [new SimpleSpanProcessor(memoryExporter)],
    })

    const { setTracerProviderForTests, withApiTrace, FLUSH_TIMEOUT_MS } =
      await import('@/lib/tracing')
    setTracerProviderForTests(testProvider)

    vi.spyOn(testProvider, 'forceFlush').mockImplementation(
      () =>
        new Promise(() => {
          /* never resolves */
        })
    )

    const pending = withApiTrace('/api/membership-request', 'POST', async () =>
      Response.json({ success: true }, { status: 200 })
    )

    await vi.advanceTimersByTimeAsync(FLUSH_TIMEOUT_MS)

    const response = await pending
    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ success: true })

    vi.useRealTimers()
  })

  it('does not attach query strings or request bodies to span attributes', async () => {
    const memoryExporter = new InMemorySpanExporter()
    const testProvider = new BasicTracerProvider({
      resource: resourceFromAttributes({
        [ATTR_SERVICE_NAME]: 'paradise-gym',
      }),
      spanProcessors: [new SimpleSpanProcessor(memoryExporter)],
    })

    const { setTracerProviderForTests, withApiTrace } = await import(
      '@/lib/tracing'
    )
    setTracerProviderForTests(testProvider)
    vi.spyOn(testProvider, 'forceFlush').mockResolvedValue(undefined)

    await withApiTrace('/api/tour-request', 'POST', async () => {
      // Handler may see PII — tracing must not record it.
      const body = {
        email: 'pii@example.com',
        phone: '555-0100',
        notes: 'call me',
      }
      expect(body.email).toBeTruthy()
      return Response.json({ success: true }, { status: 200 })
    })

    const attrs = memoryExporter.getFinishedSpans()[0].attributes
    expect(Object.keys(attrs).sort()).toEqual([
      'http.request.method',
      'http.response.status_code',
      'http.route',
    ])
    expect(JSON.stringify(attrs)).not.toContain('pii@example.com')
    expect(JSON.stringify(attrs)).not.toContain('555-0100')
    expect(JSON.stringify(attrs)).not.toContain('?')
  })
})
