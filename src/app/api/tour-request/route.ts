import { handleTourRequest } from '@/lib/api/tour-request'
import { withApiTrace } from '@/lib/tracing'

export async function POST(request: Request) {
  return withApiTrace('/api/tour-request', 'POST', () =>
    handleTourRequest(request)
  )
}
