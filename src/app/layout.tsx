import { Archivo, Protest_Strike } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import './globals.css'
import { cn } from '@/lib/utils'
import { Providers } from '@/components/providers'
import { BOOT_SCRIPT } from '@/lib/boot-script'
import { promoDaysLeft } from '@/lib/promo'
import { JsonLd } from '@/components/json-ld'
import { rootMetadata, websiteJsonLd } from '@/lib/seo'

const display = Protest_Strike({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-heading',
  display: 'swap',
})

const sans = Archivo({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata = rootMetadata

// Rebuild hourly so dated offers leave the HTML soon after they end.
export const revalidate = 3600

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <JsonLd data={websiteJsonLd()} />
      </head>
      <body
        className={cn(
          'min-h-screen bg-night font-sans text-chalk antialiased',
          display.variable,
          sans.variable
        )}
      >
        <Providers promoDaysLeft={promoDaysLeft()}>{children}</Providers>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
