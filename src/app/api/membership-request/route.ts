import { handleMembershipRequest } from '@/lib/api/membership-request'
import { withApiTrace } from '@/lib/tracing'

export async function POST(request: Request) {
  return withApiTrace('/api/membership-request', 'POST', () =>
    handleMembershipRequest(request)
  )
}
