import { SpanStatusCode, trace, type Tracer } from '@opentelemetry/api'
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-proto'
import { resourceFromAttributes } from '@opentelemetry/resources'
import {
  BasicTracerProvider,
  BatchSpanProcessor,
} from '@opentelemetry/sdk-trace-base'
import {
  ATTR_SERVICE_NAME,
  SEMRESATTRS_DEPLOYMENT_ENVIRONMENT,
} from '@opentelemetry/semantic-conventions'
import { recordApiRouteMetrics } from '@/lib/metrics'
import { getPostHogHost, getPostHogKey } from '@/lib/posthog'

export const TRACING_SERVICE_NAME = 'paradise-gym'
export const FLUSH_TIMEOUT_MS = 800

/** Non-PII attributes allowed on API route spans. */
export const ALLOWED_SPAN_ATTRIBUTES = [
  'http.route',
  'http.request.method',
  'http.response.status_code',
  'error.type',
] as const

type AllowedSpanAttribute = (typeof ALLOWED_SPAN_ATTRIBUTES)[number]

let provider: BasicTracerProvider | null = null
let registrationAttempted = false

export function getTracesEndpoint(): string {
  return `${getPostHogHost().replace(/\/$/, '')}/i/v1/traces`
}

export function getDeploymentEnvironment(): string {
  return process.env.VERCEL_ENV || process.env.NODE_ENV || 'production'
}

export function getTracingResourceAttributes(): Record<string, string> {
  return {
    [ATTR_SERVICE_NAME]: TRACING_SERVICE_NAME,
    [SEMRESATTRS_DEPLOYMENT_ENVIRONMENT]: getDeploymentEnvironment(),
  }
}

export function isTracingEnabled(): boolean {
  return Boolean(getPostHogKey())
}

export function getTracerProvider(): BasicTracerProvider | null {
  return provider
}

/**
 * Initialize the OTLP tracer provider when a PostHog project key is present.
 * No-ops cleanly (zero network, zero console noise) when the key is unset.
 */
export function registerTracing(): boolean {
  if (registrationAttempted) {
    return provider !== null
  }
  registrationAttempted = true

  const key = getPostHogKey()
  if (!key) {
    provider = null
    return false
  }

  const exporter = new OTLPTraceExporter({
    url: getTracesEndpoint(),
    headers: {
      Authorization: `Bearer ${key}`,
    },
  })

  // Keep the provider private — do NOT call trace.setGlobalTracerProvider.
  // Registering globally would enable Next.js built-in spans that attach
  // unsanitized `http.target` (full URL/query), bypassing our non-PII allowlist.
  provider = new BasicTracerProvider({
    resource: resourceFromAttributes(getTracingResourceAttributes()),
    spanProcessors: [new BatchSpanProcessor(exporter)],
  })

  return true
}

function getTracer(): Tracer | null {
  if (!provider) {
    registerTracing()
  }
  if (!provider) return null
  return provider.getTracer(TRACING_SERVICE_NAME)
}

async function flushSafely(activeProvider: BasicTracerProvider): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined
  try {
    await Promise.race([
      activeProvider.forceFlush(),
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, FLUSH_TIMEOUT_MS)
      }),
    ])
  } catch {
    // Fail open: never delay or fail the user request on export/flush errors.
  } finally {
    if (timer !== undefined) {
      clearTimeout(timer)
    }
  }
}

function setAllowedAttribute(
  span: { setAttribute: (key: string, value: string | number) => void },
  key: AllowedSpanAttribute,
  value: string | number
): void {
  span.setAttribute(key, value)
}

/**
 * Wrap a Next.js API route handler with a manual non-PII span, PostHog metrics,
 * and serverless forceFlush. Always returns the handler response (or rethrows
 * the handler error); flush/export failures never surface to the caller.
 */
export async function withApiTrace(
  route: string,
  method: string,
  handler: () => Promise<Response>
): Promise<Response> {
  const startedAt = Date.now()
  const tracer = getTracer()
  const activeProvider = provider

  const emitMetrics = async (statusCode: number) => {
    await recordApiRouteMetrics(route, statusCode, Date.now() - startedAt)
  }

  if (!tracer || !activeProvider) {
    try {
      const response = await handler()
      await emitMetrics(response.status)
      return response
    } catch (err) {
      await emitMetrics(500)
      throw err
    }
  }

  return tracer.startActiveSpan(`${method} ${route}`, async (span) => {
    let statusCode = 500
    try {
      setAllowedAttribute(span, 'http.route', route)
      setAllowedAttribute(span, 'http.request.method', method)

      const response = await handler()
      statusCode = response.status
      setAllowedAttribute(span, 'http.response.status_code', response.status)

      if (response.status >= 500) {
        span.setStatus({ code: SpanStatusCode.ERROR })
      } else {
        span.setStatus({ code: SpanStatusCode.OK })
      }

      return response
    } catch (err) {
      const errorType =
        err instanceof Error && err.name ? err.name : 'Error'
      setAllowedAttribute(span, 'error.type', errorType)
      span.setStatus({ code: SpanStatusCode.ERROR })
      throw err
    } finally {
      span.end()
      await emitMetrics(statusCode)
      await flushSafely(activeProvider)
    }
  })
}

/** Reset module state between unit tests. */
export function resetTracingForTests(): void {
  provider = null
  registrationAttempted = false
  trace.disable()
}

/** Inject a provider for unit tests (skips OTLP registration). */
export function setTracerProviderForTests(
  testProvider: BasicTracerProvider | null
): void {
  provider = testProvider
  registrationAttempted = true
}
