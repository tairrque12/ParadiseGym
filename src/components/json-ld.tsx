import { jsonLdScriptContent, type JsonLdPayload } from '@/lib/seo'

export function JsonLd({ data }: { data: JsonLdPayload }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: jsonLdScriptContent(data) }}
    />
  )
}
