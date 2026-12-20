import Image from 'next/image'
import { MaskedLine } from '@/components/motion'
import { cn } from '@/lib/utils'

type LogoProps = {
  compact?: boolean
  className?: string
}

export function Logo({ compact = false, className }: LogoProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      <Image
        src="/images/paradise-mark.png"
        alt="Paradise Gym"
        width={327}
        height={368}
        className={cn('w-auto object-contain', compact ? 'h-8' : 'h-10')}
      />
      {compact ? (
        <span className="sr-only">Paradise Gym</span>
      ) : (
        <span className="text-sm font-medium tracking-[0.01em] text-white">
          Paradise Gym
        </span>
      )}
    </div>
  )
}

export function Wordmark({ as: Heading = 'h1', className }: { as?: 'h1' | 'h2'; className?: string }) {
  return (
    <Heading
      className={cn(
        'font-heading text-[clamp(2.75rem,13vw,3.75rem)] font-light leading-[0.94] tracking-[-0.02em] text-alabaster md:text-[clamp(4.25rem,6.5vw,5.75rem)] md:leading-[0.9]',
        className
      )}
    >
      <MaskedLine>Paradise</MaskedLine>
      <MaskedLine delay={0.12}>Gym</MaskedLine>
    </Heading>
  )
}
