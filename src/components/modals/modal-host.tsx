'use client'

import { MembershipRequestModal } from '@/components/modals/membership-request-modal'
import { TourRequestModal } from '@/components/modals/tour-request-modal'
import { useModal } from '@/context/modal-context'

export function ModalHost() {
  const { activeModal, closeModal, location, membershipType } = useModal()

  return (
    <>
      <TourRequestModal
        open={activeModal === 'tour'}
        location={location}
        onOpenChange={(open) => {
          if (!open) closeModal()
        }}
      />
      <MembershipRequestModal
        open={activeModal === 'membership'}
        location={location}
        initialMembershipType={membershipType}
        onOpenChange={(open) => {
          if (!open) closeModal()
        }}
      />
    </>
  )
}
