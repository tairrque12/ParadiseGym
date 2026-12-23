'use client'

import { track } from '@vercel/analytics'
import { capturePostHogEvent } from '@/lib/posthog'

export type AnalyticsLocation = 'harlingen' | 'mcallen'
export type TourPlacement = 'hero' | 'header' | 'mobile_menu' | 'sticky' | 'section'
export type JoinPlacement = 'hero' | 'header' | 'mobile_menu' | 'mobile_bar'
export type PhonePlacement = 'footer' | 'hours' | 'mobile_menu'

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
}) {
  trackEvent('location_selected', properties)
}

export function trackJoinOnlineClick(properties: {
  location: AnalyticsLocation
  placement: JoinPlacement
}) {
  trackEvent('join_online_click', properties)
}

export function trackPlanClick(properties: {
  plan: string
  location: AnalyticsLocation
}) {
  trackEvent('plan_click', properties)
}

export function trackPlanPickerResult(properties: {
  plan: string
  location: AnalyticsLocation
}) {
  trackEvent('plan_picker_result', properties)
}

export function trackPhoneClick(properties: {
  location: AnalyticsLocation
  placement: PhonePlacement
}) {
  trackEvent('phone_click', properties)
}

export function trackAnnouncementBarClick() {
  trackEvent('announcement_bar_click', { location: 'mcallen' })
}
