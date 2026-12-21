'use client'

import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { trackMembershipRequestSubmitted } from '@/lib/analytics'
import type { LocationId } from '@/lib/locations'
import {
  MEMBERSHIP_OPTIONS,
  getMembershipSelectLabel,
} from '@/lib/membership-options'
import { cn } from '@/lib/utils'
import { membershipRequestSchema } from '@/lib/validations/membership'
import type { z } from 'zod'

type MembershipRequestFormInput = z.input<typeof membershipRequestSchema>

type MembershipRequestModalProps = {
  open: boolean
  location: LocationId
  onOpenChange: (open: boolean) => void
  initialMembershipType?: string
}

const fieldClassName =
  'h-12 rounded-none border-white/15 bg-white/[0.03] px-3 text-base text-white transition-colors duration-200 placeholder:text-white/30 focus-visible:border-neon/80 focus-visible:ring-1 focus-visible:ring-neon/40 md:text-base motion-reduce:transition-none'

export function MembershipRequestModal({
  open,
  location,
  onOpenChange,
  initialMembershipType = '',
}: MembershipRequestModalProps) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle'
  )

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MembershipRequestFormInput>({
    resolver: zodResolver(membershipRequestSchema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      age: '',
      membership_type: initialMembershipType,
    },
  })

  useEffect(() => {
    if (!open) {
      setStatus('idle')
      return
    }

    reset({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      age: '',
      membership_type: initialMembershipType,
    })
  }, [open, initialMembershipType, reset])

  const handleOpenChange = (next: boolean) => {
    if (!next && status === 'submitting') return
    onOpenChange(next)
  }

  const onSubmit = handleSubmit(async (values) => {
    setStatus('submitting')

    try {
      const response = await fetch('/api/membership-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (!response.ok) {
        setStatus('error')
        return
      }

      trackMembershipRequestSubmitted({ location })
      setStatus('success')
    } catch {
      setStatus('error')
    }
  })

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        layout="sheet"
        showCloseButton={status !== 'submitting'}
      >
        {status === 'success' ? (
          <div className="space-y-4 py-6 text-center" role="status">
            <h2 className="font-heading text-3xl uppercase tracking-tight text-neon">
              Request Received
            </h2>
            <p className="text-sm text-white/70">
              We&apos;ll reach out shortly to help you join Paradise Gym.
            </p>
            <button
              type="button"
              className="mt-2 inline-flex items-center justify-center bg-neon px-6 py-3 text-sm font-semibold uppercase tracking-wider text-carbon"
              onClick={() => onOpenChange(false)}
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="font-heading text-3xl uppercase tracking-tight text-white">
                Request Membership
              </DialogTitle>
              <DialogDescription className="text-white/60">
                Tell us about yourself and we&apos;ll follow up to get you on
                the floor.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit} className="grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="membership-first-name">First name</Label>
                  <Input
                    id="membership-first-name"
                    className={fieldClassName}
                    aria-invalid={!!errors.first_name}
                    {...register('first_name')}
                  />
                  {errors.first_name && (
                    <p className="text-xs text-red-400">{errors.first_name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="membership-last-name">Last name</Label>
                  <Input
                    id="membership-last-name"
                    className={fieldClassName}
                    aria-invalid={!!errors.last_name}
                    {...register('last_name')}
                  />
                  {errors.last_name && (
                    <p className="text-xs text-red-400">{errors.last_name.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="membership-email">Email</Label>
                <Input
                  id="membership-email"
                  type="email"
                  className={fieldClassName}
                  aria-invalid={!!errors.email}
                  {...register('email')}
                />
                {errors.email && (
                  <p className="text-xs text-red-400">{errors.email.message}</p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="membership-phone">Phone</Label>
                  <Input
                    id="membership-phone"
                    type="tel"
                    className={fieldClassName}
                    aria-invalid={!!errors.phone}
                    {...register('phone')}
                  />
                  {errors.phone && (
                    <p className="text-xs text-red-400">{errors.phone.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="membership-age">Age</Label>
                  <Input
                    id="membership-age"
                    type="number"
                    className={fieldClassName}
                    aria-invalid={!!errors.age}
                    {...register('age')}
                  />
                  {errors.age && (
                    <p className="text-xs text-red-400">{errors.age.message}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="membership-type">Membership type</Label>
                <select
                  id="membership-type"
                  aria-label="Membership type"
                  className={cn(fieldClassName, 'w-full px-3')}
                  aria-invalid={!!errors.membership_type}
                  {...register('membership_type')}
                >
                  <option value="">Select a plan</option>
                  {MEMBERSHIP_OPTIONS.map((option) => (
                    <option key={option.slug} value={option.slug}>
                      {getMembershipSelectLabel(option.slug)}
                    </option>
                  ))}
                </select>
                {errors.membership_type && (
                  <p className="text-xs text-red-400">
                    {errors.membership_type.message}
                  </p>
                )}
              </div>

              {status === 'error' && (
                <p className="text-sm text-red-400">
                  Something went wrong. Please try again.
                </p>
              )}

              <button
                type="submit"
                disabled={status === 'submitting'}
                className="mt-2 inline-flex w-full items-center justify-center bg-neon px-4 py-3 text-sm font-semibold uppercase tracking-wider text-carbon transition hover:shadow-neon disabled:cursor-not-allowed disabled:opacity-60"
              >
                {status === 'submitting' ? 'Submitting...' : 'Submit Request'}
              </button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
