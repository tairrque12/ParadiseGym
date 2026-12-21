export const DEFAULT_POSTHOG_HOST = 'https://us.i.posthog.com'
export const POSTHOG_APP_PROPERTY = 'paradise-gym' as const

const PII_PROPERTY_KEYS = ['email', 'phone', 'name', 'message', 'notes'] as const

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

export function isPostHogExcludedPath(
  pathname: string | null | undefined
): boolean {
  if (!pathname) return false
  return pathname === '/admin' || pathname.startsWith('/admin/')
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

export function filterPostHogBeforeSend(
  event: PostHogCaptureEvent | null | undefined
): PostHogCaptureEvent | null {
  if (!event) return null

  const windowPath =
    typeof window !== 'undefined' ? window.location.pathname : undefined
  const eventPath = event.properties?.$pathname
  const eventPathname =
    typeof eventPath === 'string' ? eventPath : undefined

  if (
    isPostHogExcludedPath(windowPath) ||
    isPostHogExcludedPath(eventPathname)
  ) {
    return null
  }

  if (!event.properties || typeof event.properties !== 'object') {
    return event
  }

  return {
    ...event,
    properties: stripPiiProperties(event.properties),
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

  const posthogBootstrap = ((f: Document, b: Window & { posthog?: PostHogClient }) => {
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

export function initPostHog(): boolean {
  const key = getPostHogKey()
  if (!key) return false
  if (typeof window === 'undefined') return false
  if (window.__paradisePostHogInitialized) return true

  const posthog = ensurePostHogSnippet()
  posthog.init(key, {
    api_host: getPostHogHost(),
    capture_pageview: false,
    autocapture: true,
    capture_heatmaps: true,
    session_recording: {
      maskAllInputs: true,
    },
    before_send: filterPostHogBeforeSend,
  })
  posthog.register({ app: POSTHOG_APP_PROPERTY })
  window.__paradisePostHogInitialized = true
  return true
}

export function capturePostHogEvent(
  name: string,
  properties?: Record<string, string | number | boolean | null>
): void {
  if (!getPostHogKey()) return
  if (typeof window === 'undefined') return
  if (isPostHogExcludedPath(window.location.pathname)) return

  const posthog = window.posthog
  if (!posthog || typeof posthog.capture !== 'function') return

  posthog.capture(name, properties)
}

export function handlePostHogPathChange(
  pathname: string | null | undefined
): void {
  if (!getPostHogKey()) return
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
