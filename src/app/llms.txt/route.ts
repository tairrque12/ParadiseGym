import { llmsTxtBody } from '@/lib/llms'

export function GET(): Response {
  return new Response(llmsTxtBody(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}