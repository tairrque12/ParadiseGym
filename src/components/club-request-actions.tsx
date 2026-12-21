'use client'

import { useModal } from '@/context/modal-context'
import type { LocationId } from '@/lib/locations'

export function ClubRequestActions({ locationId }: { locationId: LocationId }) {
  const { openTourModal, openMembershipModal } = useModal()
  const club = locationId === 'mcallen' ? 'McAllen' : 'Harlingen'

  return (
    <section
      aria-label={`${club} visit requests`}
      className="border-b border-[rgba(247,245,240,0.08)] bg-[#0B0B0C] py-10 text-alabaster lg:py-12"
    >
      <div className="mx-auto flex max-w-[1320px] flex-col gap-4 px-[22px] sm:flex-row sm:items-center sm:justify-between lg:px-14">
        <p className="max-w-xl text-sm text-champagne-stone">
          Prefer to talk with the {club} front desk before joining online? Send
          a tour or membership request and we will follow up.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            data-testid="request-tour"
            onClick={() => openTourModal('section')}
            className="inline-flex min-h-12 items-center justify-center rounded-sm border border-[rgba(247,245,240,0.42)] bg-transparent px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            Request a tour
          </button>
          <button
            type="button"
            data-testid="request-membership"
            onClick={() => openMembershipModal()}
            className="inline-flex min-h-12 items-center justify-center rounded-sm bg-alabaster px-7 text-[12px] font-medium uppercase tracking-[0.16em] text-jet focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne"
          >
            Request membership
          </button>
        </div>
      </div>
    </section>
  )
}
