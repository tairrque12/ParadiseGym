'use client'

import { track } from '@vercel/analytics'
import { capturePostHogEvent } from '@/lib/posthog'

export type AnalyticsLocation = 'harlingen' | 'mcallen'
export type TourPlacement = 'hero' | 'header' | 'mobile_menu' | 'sticky' | 'section'
export type JoinSource =
  | 'chooser_door'
  | 'hero'
  | 'header'
  | 'mobile_menu'
  | 'sticky_bar'
  | 'gallery'
export type PhoneSource = 'footer' | 'hours' | 'mobile_menu' | 'faq'
export type LocationSource =
  | 'chooser_door'
  | 'header_toggle'
  | 'mobile_menu'
  | 'change_location'
  | 'footer_switch'
  | 'gallery'
export type PlanClickSource = 'pricing_card' | 'picker'
export type PlanPickerStay = 'week' | 'month' | 'longer'
export type PlanPickerPay = 'commit' | 'flexible' | 'upfront' | 'none'
export type DirectionsSource =
  | 'directions_button'
  | 'address_link'
  | 'chooser_door'
  | 'hours'
  | 'footer'
export type SocialNetwork = 'instagram' | 'tiktok'

type AnalyticsValue = string | number | boolean | null

export function analyticsLocation(pathname: string): AnalyticsLocation {
  return pathname === '/mcallen' ? 'mcallen' : 'harlingen'
}

function trackEvent(name: string, properties: Record<string, AnalyticsValue>) {
  try {
    track(name, properties)
  } catch (error) {
    console.error('Analytics event failed:', error)
  }

  try {
    capturePostHogEvent(name, properties)
  } catch (error) {
    console.error('PostHog event failed:', error)
  }
}

export function trackTourCtaClick(properties: {
  location: AnalyticsLocation
  placement: TourPlacement
}) {
  trackEvent('tour_cta_click', properties)
}

/** @deprecated Prefer trackTourRequestSubmitted — kept for older call sites. */
export function trackTourFormSubmit(properties: { location: AnalyticsLocation }) {
  trackTourRequestSubmitted(properties)
}

export function trackTourRequestSubmitted(properties: {
  location: AnalyticsLocation
}) {
  trackEvent('tour_request_submitted', properties)
}

export function trackMembershipRequestSubmitted(properties: {
  location: AnalyticsLocation
}) {
  trackEvent('membership_request_submitted', properties)
}

export function trackLocationSelected(properties: {
  location: AnalyticsLocation
  source: LocationSource
}) {
  trackEvent('location_selected', properties)
}

/**
 * `placement` is what these events carried before `source`. Both are sent so
 * charts built on the older property keep working.
 */
export function joinPlacement(source: JoinSource): string {
  return source === 'sticky_bar' ? 'mobile_bar' : source
}

export function trackJoinOnlineClick({
  location,
  source,
}: {
  location: AnalyticsLocation
  source: JoinSource
}) {
  trackEvent('join_online_click', { location, source, placement: joinPlacement(source) })
}

export function trackPlanClick(properties: {
  plan: string
  location: AnalyticsLocation
  source: PlanClickSource
}) {
  trackEvent('plan_click', properties)
}

export function trackPlanPickerResult(properties: {
  plan: string
  location: AnalyticsLocation
  stay: PlanPickerStay
  pay: PlanPickerPay
}) {
  trackEvent('plan_picker_result', { ...properties, source: 'picker' })
}

export function trackPhoneClick({
  location,
  source,
}: {
  location: AnalyticsLocation
  source: PhoneSource
}) {
  trackEvent('phone_click', { location, source, placement: source })
}

export function trackDirectionsClick(properties: {
  location: AnalyticsLocation
  source: DirectionsSource
}) {
  trackEvent('directions_click', properties)
}

export function trackSocialClick(properties: { network: SocialNetwork }) {
  trackEvent('social_click', properties)
}

export function trackAnnouncementBarClick() {
  trackEvent('announcement_bar_click', { location: 'mcallen' })
}
