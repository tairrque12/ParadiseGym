import {
  getPostHogHost,
  getPostHogKey,
  isPostHogExcludedPath,
  normalizePostHogPath,
  POSTHOG_APP_PROPERTY,
  shouldCapturePostHog,
} from '@/lib/posthog'

export const METRICS_SERVICE_NAME = 'paradise-gym'
export const METRICS_FLUSH_TIMEOUT_MS = 800

/** PostHog SDK default histogram bounds (milliseconds). */
export const DEFAULT_HISTOGRAM_BOUNDS_MS = [
  0, 5, 10, 25, 50, 75, 100, 250, 500, 750, 1000, 2500, 5000, 7500, 10000,
] as const

export const METRIC_API_REQUESTS = 'app.api.requests'
export const METRIC_API_DURATION_MS = 'app.api.duration_ms'
export const METRIC_WEB_PAGE_LOAD_MS = 'app.web.page_load_ms'

export type StatusClass = '2xx' | '3xx' | '4xx' | '5xx' | '1xx'

type OtlpAnyValue = { stringValue: string } | { intValue: string } | { doubleValue: number }

type OtlpKeyValue = { key: string; value: OtlpAnyValue }

type OtlpMetric = {
  name: string
  unit: string
  sum?: {
    aggregationTemporality: number
    isMonotonic: boolean
    dataPoints: Array<{
      timeUnixNano: string
      asInt: string
      attributes: OtlpKeyValue[]
    }>
  }
  histogram?: {
    aggregationTemporality: number
    dataPoints: Array<{
      timeUnixNano: string
      count: string
      sum: number
      min: number
      max: number
      bucketCounts: string[]
      explicitBounds: number[]
      attributes: OtlpKeyValue[]
    }>
  }
}

type ExportMetricsRequest = {
  resourceMetrics: Array<{
    resource: { attributes: OtlpKeyValue[] }
    scopeMetrics: Array<{
      scope: { name: string }
      metrics: OtlpMetric[]
    }>
  }>
}

type FetchLike = (
  input: string,
  init?: {
    method?: string
    headers?: Record<string, string>
    body?: string
    keepalive?: boolean
    signal?: AbortSignal
  }
) => Promise<unknown>

let fetchImpl: FetchLike | null = null
let hardNavigationMetricSent = false

export function getMetricsEndpoint(): string {
  return `${getPostHogHost().replace(/\/$/, '')}/i/v1/metrics`
}

export function isMetricsEnabled(): boolean {
  // Browser: require production host + key. Server: key only (env-gated).
  return shouldCapturePostHog()
}

export function statusClassFromCode(statusCode: number): StatusClass {
  if (statusCode >= 500) return '5xx'
  if (statusCode >= 400) return '4xx'
  if (statusCode >= 300) return '3xx'
  if (statusCode >= 200) return '2xx'
  return '1xx'
}

export function timeUnixNanoNow(nowMs: number = Date.now()): string {
  return `${BigInt(Math.floor(nowMs)) * BigInt(1_000_000)}`
}

export function histogramBucketCounts(
  value: number,
  bounds: readonly number[] = DEFAULT_HISTOGRAM_BOUNDS_MS
): string[] {
  const counts = Array.from({ length: bounds.length + 1 }, () => 0)
  let placed = false
  for (let i = 0; i < bounds.length; i++) {
    if (value <= bounds[i]) {
      counts[i] = 1
      placed = true
      break
    }
  }
  if (!placed) {
    counts[bounds.length] = 1
  }
  return counts.map(String)
}

function stringAttr(key: string, value: string): OtlpKeyValue {
  return { key, value: { stringValue: value } }
}

function resourceAttributes(): OtlpKeyValue[] {
  return [
    stringAttr('service.name', METRICS_SERVICE_NAME),
    stringAttr(
      'deployment.environment',
      process.env.VERCEL_ENV || process.env.NODE_ENV || 'production'
    ),
  ]
}

function appAttributes(
  extra: Record<string, string>
): OtlpKeyValue[] {
  return [
    stringAttr('app', POSTHOG_APP_PROPERTY),
    ...Object.entries(extra).map(([key, value]) => stringAttr(key, value)),
  ]
}

export function buildCounterMetric(
  name: string,
  attributes: Record<string, string>,
  value: number = 1,
  nowMs?: number
): OtlpMetric {
  return {
    name,
    unit: '1',
    sum: {
      aggregationTemporality: 1, // DELTA
      isMonotonic: true,
      dataPoints: [
        {
          timeUnixNano: timeUnixNanoNow(nowMs),
          asInt: String(Math.trunc(value)),
          attributes: appAttributes(attributes),
        },
      ],
    },
  }
}

export function buildHistogramMetric(
  name: string,
  valueMs: number,
  attributes: Record<string, string>,
  nowMs?: number
): OtlpMetric {
  const safeValue = Number.isFinite(valueMs) && valueMs >= 0 ? valueMs : 0
  return {
    name,
    unit: 'ms',
    histogram: {
      aggregationTemporality: 1, // DELTA
      dataPoints: [
        {
          timeUnixNano: timeUnixNanoNow(nowMs),
          count: '1',
          sum: safeValue,
          min: safeValue,
          max: safeValue,
          bucketCounts: histogramBucketCounts(safeValue),
          explicitBounds: [...DEFAULT_HISTOGRAM_BOUNDS_MS],
          attributes: appAttributes(attributes),
        },
      ],
    },
  }
}

export function buildExportMetricsPayload(
  metrics: OtlpMetric[]
): ExportMetricsRequest {
  return {
    resourceMetrics: [
      {
        resource: { attributes: resourceAttributes() },
        scopeMetrics: [
          {
            scope: { name: 'paradise-gym-metrics' },
            metrics,
          },
        ],
      },
    ],
  }
}

function getFetch(): FetchLike | null {
  if (fetchImpl) return fetchImpl
  if (typeof fetch === 'function') {
    return fetch as FetchLike
  }
  return null
}

/**
 * POST OTLP metrics JSON to PostHog. Fail-open with a short timeout.
 * Never throws; never logs when the key is unset.
 */
export async function exportMetrics(
  metrics: OtlpMetric[],
  options: { keepalive?: boolean } = {}
): Promise<boolean> {
  if (!isMetricsEnabled()) return false
  const key = getPostHogKey()
  if (!key || metrics.length === 0) return false

  const fetchFn = getFetch()
  if (!fetchFn) return false

  const controller =
    typeof AbortController !== 'undefined' ? new AbortController() : null
  let timer: ReturnType<typeof setTimeout> | undefined

  try {
    const payload = buildExportMetricsPayload(metrics)
    const request = fetchFn(getMetricsEndpoint(), {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      keepalive: options.keepalive === true,
      signal: controller?.signal,
    })

    await Promise.race([
      request.then(() => undefined).catch(() => undefined),
      new Promise<void>((resolve) => {
        timer = setTimeout(() => {
          controller?.abort()
          resolve()
        }, METRICS_FLUSH_TIMEOUT_MS)
      }),
    ])
    return true
  } catch {
    return false
  } finally {
    if (timer !== undefined) clearTimeout(timer)
  }
}

/** Emit `app.api.requests` + `app.api.duration_ms` for a finished API route. */
export async function recordApiRouteMetrics(
  route: string,
  statusCode: number,
  durationMs: number
): Promise<void> {
  if (!isMetricsEnabled()) return

  const statusClass = statusClassFromCode(statusCode)
  const attributes = { route, status_class: statusClass }

  await exportMetrics([
    buildCounterMetric(METRIC_API_REQUESTS, attributes),
    buildHistogramMetric(METRIC_API_DURATION_MS, durationMs, attributes),
  ])
}

export function getNavigationPageLoadMs(): number | null {
  if (typeof performance === 'undefined') return null
  const entries = performance.getEntriesByType('navigation')
  const nav = entries[0] as PerformanceNavigationTiming | undefined
  if (!nav) return null
  if (typeof nav.duration === 'number' && Number.isFinite(nav.duration) && nav.duration >= 0) {
    return nav.duration
  }
  return null
}

/**
 * Emit `app.web.page_load_ms` for a public pathname.
 * Skips excluded/admin/auth/private routes. Pathname only — no query/PII.
 */
export async function recordWebPageLoadMetric(
  pathname: string | null | undefined
): Promise<boolean> {
  if (!isMetricsEnabled()) return false
  if (!pathname) return false

  const normalized = normalizePostHogPath(pathname)
  if (isPostHogExcludedPath(normalized)) return false

  let durationMs: number

  if (!hardNavigationMetricSent) {
    const navMs = getNavigationPageLoadMs()
    hardNavigationMetricSent = true
    durationMs =
      navMs != null ? navMs : await measureSoftNavigationMs()
  } else {
    // Soft navigations: measure to next paint (Navigation Timing is one-shot).
    durationMs = await measureSoftNavigationMs()
  }

  await exportMetrics(
    [
      buildHistogramMetric(METRIC_WEB_PAGE_LOAD_MS, durationMs, {
        pathname: normalized,
      }),
    ],
    { keepalive: true }
  )
  return true
}

function measureSoftNavigationMs(): Promise<number> {
  if (typeof performance === 'undefined' || typeof requestAnimationFrame !== 'function') {
    return Promise.resolve(0)
  }

  const start = performance.now()
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        resolve(Math.max(0, performance.now() - start))
      })
    })
  })
}

/** Test helpers */
export function resetMetricsForTests(): void {
  fetchImpl = null
  hardNavigationMetricSent = false
}

export function setMetricsFetchForTests(fn: FetchLike | null): void {
  fetchImpl = fn
}

export function setHardNavigationMetricSentForTests(value: boolean): void {
  hardNavigationMetricSent = value
}
