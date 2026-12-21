import '@/tests/mocks/react'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { track } from '@vercel/analytics'
import { MembershipRequestModal } from '@/components/modals/membership-request-modal'

vi.mock('@vercel/analytics', () => ({
  track: vi.fn(),
}))

describe('MembershipRequestModal', () => {
  beforeEach(() => {
    vi.mocked(track).mockClear()
    vi.spyOn(global, 'fetch')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('records membership_request_submitted with non-PII location on success', async () => {
    const user = userEvent.setup()
    let capturedBody: unknown

    vi.mocked(global.fetch).mockImplementation(async (_input, init) => {
      capturedBody = JSON.parse(String(init?.body))
      return new Response(JSON.stringify({ success: true }), { status: 200 })
    })

    render(
      <MembershipRequestModal
        open
        location="mcallen"
        initialMembershipType="month_to_month"
        onOpenChange={vi.fn()}
      />
    )

    await user.type(screen.getByLabelText(/first name/i), 'Alex')
    await user.type(screen.getByLabelText(/last name/i), 'Rivera')
    await user.type(screen.getByLabelText(/email/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/phone/i), '956-244-6692')
    await user.type(screen.getByLabelText(/age/i), '28')
    await user.click(screen.getByRole('button', { name: /submit request/i }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/request received/i)
    })

    expect(capturedBody).toMatchObject({
      first_name: 'Alex',
      last_name: 'Rivera',
      email: 'alex@example.com',
      phone: '956-244-6692',
      membership_type: 'month_to_month',
    })

    expect(track).toHaveBeenCalledTimes(1)
    expect(track).toHaveBeenCalledWith('membership_request_submitted', {
      location: 'mcallen',
    })

    const serialized = JSON.stringify(track.mock.calls)
    expect(serialized).not.toContain('Alex')
    expect(serialized).not.toContain('alex@example.com')
    expect(serialized).not.toContain('956-244-6692')
  })

  it('does not record a submit when validation fails', async () => {
    const user = userEvent.setup()
    render(
      <MembershipRequestModal open location="harlingen" onOpenChange={vi.fn()} />
    )

    await user.click(screen.getByRole('button', { name: /submit request/i }))

    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument()
    expect(track).not.toHaveBeenCalled()
    expect(global.fetch).not.toHaveBeenCalled()
  })

  it('does not record a submit when the request fails', async () => {
    const user = userEvent.setup()
    vi.mocked(global.fetch).mockResolvedValue(
      new Response(JSON.stringify({ error: 'nope' }), { status: 500 })
    )

    render(
      <MembershipRequestModal
        open
        location="harlingen"
        initialMembershipType="one_month"
        onOpenChange={vi.fn()}
      />
    )

    await user.type(screen.getByLabelText(/first name/i), 'Alex')
    await user.type(screen.getByLabelText(/last name/i), 'Rivera')
    await user.type(screen.getByLabelText(/email/i), 'alex@example.com')
    await user.type(screen.getByLabelText(/phone/i), '956-244-6692')
    await user.type(screen.getByLabelText(/age/i), '28')
    await user.click(screen.getByRole('button', { name: /submit request/i }))

    expect(await screen.findByText(/something went wrong/i)).toBeInTheDocument()
    expect(track).not.toHaveBeenCalled()
  })
})
