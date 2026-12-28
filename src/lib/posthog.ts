export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com'
export const POSTHOG_APP_PROPERTY = 'paradise-gym' as const
/** Web SDK has no `session_recording.sampleRate`; sample 40% of sessions locally. */
export const REPLAY_SAMPLE_RATE = 0.4
export const REPLAY_SAMPLE_STORAGE_KEY = 'pg_posthog_replay_sampled'

/** Only these browser hosts may initialize PostHog or emit client metrics. */
export const POSTHOG_PRODUCTION_HOSTS = [
  'paradisegymofficial.com',
  'www.paradisegymofficial.com',
] as const

/** Form / visitor property keys stripped from every PostHog event. */
const PII_PROPERTY_KEYS = ['email', 'phone', 'name', 'message', 'notes'] as const

/**
 * Private / internal roots where analytics and `$exception` events must never
 * leave the browser (exact match or prefix + `/`).
 */
export const POSTHOG_EXCLUDED_ROOTS = [
  '/admin',
  '/owner',
  '/deleted',
  '/directory',
  '/auth',
  '/api',
] as const

/** Test-only hostname override (jsdom defaults to `localhost`). */
let hostnameOverrideForTests: string | null = null
/** In-memory fallback when sessionStorage is unavailable (private mode, etc.). */
let inMemoryReplaySampled: boolean | null = null

export function setPostHogHostnameForTests(hostname: string | null): void {
  hostnameOverrideForTests = hostname
}

export function getBrowserHostname(): string {
  if (hostnameOverrideForTests != null) return hostnameOverrideForTests
  if (typeof window === 'undefined') return ''
  return window.location?.hostname ?? ''
}

/**
 * Production allowlist for client capture/metrics. Explicitly rejects
 * localhost, 127.0.0.1, and `*.vercel.app` preview hosts.
 */
export function isPostHogCaptureHost(
  hostname: string | null | undefined = getBrowserHostname()
): boolean {
  const host = (hostname ?? '').trim().toLowerCase()
  if (!host) return false
  if (host === 'localhost' || host === '127.0.0.1') return false
  if (host.endsWith('.vercel.app')) return false
  return (POSTHOG_PRODUCTION_HOSTS as readonly string[]).includes(host)
}

/** Property keys that commonly carry full URLs (query/hash must be stripped). */
export const POSTHOG_URL_PROPERTY_KEYS = [
  '$current_url',
  '$referrer',
  '$initial_current_url',
  '$initial_referrer',
  '$session_entry_url',
  '$session_entry_referrer',
  '$exception_source',
  'url',
  'href',
] as const

const EXCEPTION_FRAME_URL_KEYS = ['filename', 'abs_path', 'url'] as const

export type PostHogCaptureEvent = {
  event?: string
  properties?: Record<string, unknown> | null
}

type PostHogClient = {
  init: (key: string, config: Record<string, unknown>) => void
  capture: (event: string, properties?: Record<string, unknown>) => void
  register: (properties: Record<string, unknown>) => void
  stopSessionRecording: () => void
  startSessionRecording: () => void
  opt_out_capturing: () => void
  opt_in_capturing: () => void
  has_opted_out_capturing: () => boolean
  __SV?: number
}

declare global {
  interface Window {
    posthog?: PostHogClient & Array<unknown>
    __paradisePostHogInitialized?: boolean
  }
}

export function getPostHogKey(): string | null {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim()
  return key ? key : null
}

export function getPostHogHost(): string {
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim()
  return host || DEFAULT_POSTHOG_HOST
}

/** True when a project key is set and (in the browser) the host is production. */
export function shouldCapturePostHog(): boolean {
  if (!getPostHogKey()) return false
  if (typeof window !== 'undefined') {
    return isPostHogCaptureHost()
  }
  // Server/Node: key presence is env-gated by Platform; no browser hostname.
  return true
}

/** Normalize a path for exclusion checks (ignore query/hash; trim trailing `/`). */
export function normalizePostHogPath(pathname: string): string {
  const withoutQuery = pathname.split('?')[0] ?? pathname
  const withoutHash = withoutQuery.split('#')[0] ?? withoutQuery
  if (withoutHash.length > 1 && withoutHash.endsWith('/')) {
    return withoutHash.slice(0, -1)
  }
  return withoutHash || '/'
}

export function isPostHogExcludedPath(
  pathname: string | null | undefined
): boolean {
  if (!pathname) return false
  const path = normalizePostHogPath(pathname)
  return POSTHOG_EXCLUDED_ROOTS.some(
    (root) => path === root || path.startsWith(`${root}/`)
  )
}

/** Strip query string and hash from a URL or path-like string. */
export function stripUrlQueryAndHash(value: string): string {
  const withoutQuery = value.split('?')[0] ?? value
  return withoutQuery.split('#')[0] ?? withoutQuery
}

function isUrlPropertyKey(key: string): boolean {
  if ((POSTHOG_URL_PROPERTY_KEYS as readonly string[]).includes(key)) {
    return true
  }
  return /(?:^|_)url$/i.test(key) || key.toLowerCase() === 'href'
}

function stripPiiProperties(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...properties }
  for (const key of PII_PROPERTY_KEYS) {
    delete cleaned[key]
  }
  return cleaned
}

function stripTopLevelUrlSecrets(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const cleaned: Record<string, unknown> = { ...properties }
  for (const [key, value] of Object.entries(cleaned)) {
    if (typeof value === 'string' && isUrlPropertyKey(key)) {
      cleaned[key] = stripUrlQueryAndHash(value)
    }
  }
  return cleaned
}

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi
/** US-style phone numbers (e.g. 555-123-4567, (555) 123-4567, 5551234567). */
const PHONE_RE =
  /\b(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g
const EMBEDDED_HTTP_URL_RE = /https?:\/\/[^\s"'<>]+/gi
/** Stripe / payment query params that may appear outside a full URL. */
const STRIPE_PARAM_RE =
  /\b(?:client_secret|payment_intent(?:_client_secret)?|payment_method|stripe_token|sk_live_[A-Za-z0-9]+|sk_test_[A-Za-z0-9]+|pk_live_[A-Za-z0-9]+|pk_test_[A-Za-z0-9]+|pi_[A-Za-z0-9]+|seti_[A-Za-z0-9]+)=?[^\s"'<>]*/gi

/** Strip query/hash from every http(s) URL embedded in free text. */
export function stripEmbeddedHttpUrlQueryAndHash(text: string): string {
  return text.replace(EMBEDDED_HTTP_URL_RE, (match) => {
    let end = match.length
    while (end > 0 && /[),.;!?]/.test(match[end - 1]!)) end -= 1
    return `${stripUrlQueryAndHash(match.slice(0, end))}${match.slice(end)}`
  })
}

/**
 * Scrub PII and payment secrets from exception message text:
 * emails → `[redacted-email]`, phones → `[redacted-phone]`,
 * Stripe params → `[redacted-stripe]`, and query/hash removed from embedded URLs.
 */
export function scrubExceptionMessageText(text: string): string {
  const withoutUrlSecrets = stripEmbeddedHttpUrlQueryAndHash(text)
  return withoutUrlSecrets
    .replace(EMAIL_RE, '[redacted-email]')
    .replace(PHONE_RE, '[redacted-phone]')
    .replace(STRIPE_PARAM_RE, '[redacted-stripe]')
}

function scrubStackFrame(frame: unknown): unknown {
  if (!frame || typeof frame !== 'object' || Array.isArray(frame)) return frame
  const next: Record<string, unknown> = {
    ...(frame as Record<string, unknown>),
  }
  for (const key of EXCEPTION_FRAME_URL_KEYS) {
    const value = next[key]
    if (typeof value === 'string') next[key] = stripUrlQueryAndHash(value)
  }
  return next
}

function scrubStacktrace(stacktrace: unknown): unknown {
  if (
    !stacktrace ||
    typeof stacktrace !== 'object' ||
    Array.isArray(stacktrace)
  ) {
    return stacktrace
  }
  const next: Record<string, unknown> = {
    ...(stacktrace as Record<string, unknown>),
  }
  if (Array.isArray(next.frames)) {
    next.frames = next.frames.map(scrubStackFrame)
  }
  return next
}

/** Deep-scrub PostHog `$exception_list` entries (message `value` + stack-frame URLs). */
export function scrubExceptionList(list: unknown): unknown {
  if (!Array.isArray(list)) return list
  return list.map((entry) => {
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return entry
    const next: Record<string, unknown> = {
      ...(entry as Record<string, unknown>),
    }
    if (typeof next.value === 'string') {
      next.value = scrubExceptionMessageText(next.value)
    }
    if (typeof next.$exception_message === 'string') {
      next.$exception_message = scrubExceptionMessageText(
        next.$exception_message
      )
    }
    if ('stacktrace' in next) next.stacktrace = scrubStacktrace(next.stacktrace)
    return next
  })
}

function scrubExceptionProperties(
  properties: Record<string, unknown>
): Record<string, unknown> {
  const cleaned = { ...properties }
  if (typeof cleaned.$exception_message === 'string') {
    cleaned.$exception_message = scrubExceptionMessageText(
      cleaned.$exception_message
    )
  }
  if ('$exception_list' in cleaned) {
    cleaned.$exception_list = scrubExceptionList(cleaned.$exception_list)
  }
  return cleaned
}

function pathnameFromUrl(url: unknown): string | undefined {
  if (typeof url !== 'string' || url.length === 0) return undefined
  const bare = stripUrlQueryAndHash(url)
  try {
    if (/^[a-zA-Z][a-zA-Z\d+.-]*:/.test(bare)) {
      return new URL(bare).pathname || '/'
    }
  } catch {
    // Fall through to path-like parsing below.
  }
  if (bare.startsWith('/')) return bare
  return undefined
}

/**
 * Resolve the route path used for exclusion checks from event properties or
 * the current window location.
 */
export function resolveEventPathname(
  properties: Record<string, unknown> | null | undefined
): string | undefined {
  const eventPath = properties?.$pathname
  if (typeof eventPath === 'string' && eventPath.length > 0) {
    return normalizePostHogPath(eventPath)
  }

  const fromUrl = pathnameFromUrl(properties?.$current_url)
  if (fromUrl) return normalizePostHogPath(fromUrl)

  if (typeof window !== 'undefined' && window.location?.pathname) {
    return normalizePostHogPath(window.location.pathname)
  }

  return undefined
}

/**
 * PostHog `before_send` hook shared by pageviews, custom events, and
 * `$exception` autocapture: drop excluded routes, strip PII keys + URL
 * query/hash, deeply scrub `$exception_list` / `$exception_message`, and
 * stamp `app: paradise-gym` so zero events leave without the portfolio tag.
 */
export function filterPostHogBeforeSend(
  event: PostHogCaptureEvent | null | undefined
): PostHogCaptureEvent | null {
  if (!event) return null

  if (typeof window !== 'undefined' && !isPostHogCaptureHost()) {
    return null
  }

  const windowPath =
    typeof window !== 'undefined' ? window.location.pathname : undefined
  const eventPathname = resolveEventPathname(event.properties)

  if (
    isPostHogExcludedPath(windowPath) ||
    isPostHogExcludedPath(eventPathname)
  ) {
    return null
  }

  const baseProperties =
    event.properties && typeof event.properties === 'object'
      ? event.properties
      : {}

  let properties = stripPiiProperties(baseProperties)
  properties = stripTopLevelUrlSecrets(properties)
  properties = scrubExceptionProperties(properties)
  properties = { ...properties, app: POSTHOG_APP_PROPERTY }

  return {
    ...event,
    properties,
  }
}

/**
 * Official PostHog JS snippet (array.js loader). Do not add posthog-js to
 * package.json — this injects the lightweight stub that queues calls until
 * array.js loads.
 */
function ensurePostHogSnippet(): PostHogClient {
  if (typeof window === 'undefined') {
    throw new Error('PostHog can only initialize in the browser')
  }

  if (window.posthog && typeof window.posthog.init === 'function') {
    return window.posthog
  }

  const posthogBootstrap = ((
    f: Document,
    b: Window & { posthog?: PostHogClient }
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const e: any = b.posthog || []
    if (e.__SV) return e

    b.posthog = e
    e._i = []
    e.init = function (
      token: string,
      config: Record<string, unknown>,
      name?: string
    ) {
      function assignStub(target: PostHogClient, method: string) {
        const parts = method.split('.')
        let cursor: Record<string, unknown> = target as unknown as Record<
          string,
          unknown
        >
        let methodName = method
        if (parts.length === 2) {
          cursor = cursor[parts[0]] as Record<string, unknown>
          methodName = parts[1]
        }
        cursor[methodName] = function (...args: unknown[]) {
          ;(target as unknown as unknown[]).push([method, ...args])
        }
      }

      const script = f.createElement('script')
      script.type = 'text/javascript'
      script.crossOrigin = 'anonymous'
      script.async = true
      script.dataset.paradisePosthog = 'true'
      const apiHost = String(config.api_host || DEFAULT_POSTHOG_HOST)
      script.src =
        apiHost.replace('.i.posthog.com', '-assets.i.posthog.com') +
        '/static/array.js'
      const firstScript = f.getElementsByTagName('script')[0]
      if (firstScript?.parentNode) {
        firstScript.parentNode.insertBefore(script, firstScript)
      } else {
        ;(f.head || f.body || f.documentElement).appendChild(script)
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      let instance: any = e
      if (name !== undefined) {
        instance = e[name] = []
      } else {
        name = 'posthog'
      }

      instance.people = instance.people || []
      instance.toString = function (this: unknown, skipStub?: boolean) {
        let label = 'posthog'
        if (name !== 'posthog') label += `.${name}`
        if (!skipStub) label += ' (stub)'
        return label
      }
      instance.people.toString = function () {
        return `${instance.toString(1)}.people (stub)`
      }

      const methods =
        'init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures on onFeatureFlags onSessionId getSurveys getActiveMatchingSurveys renderSurvey canRenderSurvey getNextSurveyStep identify setPersonProperties group resetGroups setPersonPropertiesForFlags resetPersonPropertiesForFlags setGroupPropertiesForFlags resetGroupPropertiesForFlags reset get_distinct_id getGroups get_session_id get_session_replay_url alias set_config startSessionRecording stopSessionRecording sessionRecordingStarted captureException loadToolbar get_property getSessionProperty createPersonProfile opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing clear_opt_out_capturing debug'.split(
          ' '
        )

      for (const method of methods) {
        assignStub(instance, method)
      }

      e._i.push([token, config, name])
    }
    e.__SV = 1
    return e as PostHogClient
  })(document, window)

  return posthogBootstrap
}

/**
 * Persist a per-tab 40% replay decision. `posthog-js` ignores
 * `session_recording.sampleRate`, so recording is gated with
 * `disable_session_recording` instead.
 */
export function shouldRecordSessionReplay(): boolean {
  try {
    const stored = window.sessionStorage.getItem(REPLAY_SAMPLE_STORAGE_KEY)
    if (stored === '1') {
      inMemoryReplaySampled = true
      return true
    }
    if (stored === '0') {
      inMemoryReplaySampled = false
      return false
    }
  } catch {
    if (inMemoryReplaySampled != null) return inMemoryReplaySampled
  }

  if (inMemoryReplaySampled != null) return inMemoryReplaySampled

  const sampledIn = Math.random() < REPLAY_SAMPLE_RATE
  inMemoryReplaySampled = sampledIn

  try {
    window.sessionStorage.setItem(
      REPLAY_SAMPLE_STORAGE_KEY,
      sampledIn ? '1' : '0'
    )
  } catch {
    // Private browsing / blocked storage: keep the in-memory roll.
  }

  return sampledIn
}

export function initPostHog(): boolean {
  if (!shouldCapturePostHog()) return false
  if (typeof window === 'undefined') return false
  if (window.__paradisePostHogInitialized) return true

  const key = getPostHogKey()
  if (!key) return false

  const shouldRecord = shouldRecordSessionReplay()
  const posthog = ensurePostHogSnippet()
  posthog.init(key, {
    api_host: getPostHogHost(),
    capture_pageview: false,
    capture_pageleave: true,
    autocapture: true,
    capture_heatmaps: true,
    capture_exceptions: true,
    disable_session_recording: !shouldRecord,
    session_recording: {
      maskAllInputs: true,
    },
    before_send: filterPostHogBeforeSend,
  })
  // Super-property for all subsequent captures. before_send also stamps
  // `app` so early SDK events ($opt_in, etc.) never leave without it.
  posthog.register({ app: POSTHOG_APP_PROPERTY })
  window.__paradisePostHogInitialized = true
  return true
}

export function capturePostHogEvent(
  name: string,
  properties?: Record<string, string | number | boolean | null>
): void {
  if (!shouldCapturePostHog()) return
  if (typeof window === 'undefined') return
  if (isPostHogExcludedPath(window.location.pathname)) return

  const posthog = window.posthog
  if (!posthog || typeof posthog.capture !== 'function') return

  posthog.capture(name, properties)
}

export function handlePostHogPathChange(
  pathname: string | null | undefined
): void {
  if (!shouldCapturePostHog()) return
  if (typeof window === 'undefined') return

  const posthog = window.posthog
  if (!posthog) return

  if (isPostHogExcludedPath(pathname)) {
    posthog.stopSessionRecording?.()
    posthog.opt_out_capturing?.()
    return
  }

  if (typeof posthog.has_opted_out_capturing === 'function') {
    if (posthog.has_opted_out_capturing()) {
      posthog.opt_in_capturing?.()
    }
  }

  if (typeof posthog.capture === 'function' && pathname) {
    posthog.capture('$pageview', { $pathname: pathname })
  }
}
