import '@/tests/mocks/react'
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Home from '@/app/page'
import HarlingenPage from '@/app/harlingen/page'
import McAllenPage from '@/app/mcallen/page'
import GalleryPage from '@/app/gallery/page'
import { Providers } from '@/components/providers'

vi.mock('next/navigation', () => ({ usePathname: () => '/' }))

function jsonLdBlocks(): unknown[] {
  return [...document.querySelectorAll('script[type="application/ld+json"]')].map(
    (script) => JSON.parse(script.textContent ?? '')
  )
}

function renderPage(page: React.ReactElement) {
  return render(<Providers>{page}</Providers>)
}

describe('structured data on pages', () => {
  it('puts both club locations on the home chooser and leaves gallery empty', () => {
    const { unmount } = renderPage(<Home />)
    const homeBlocks = jsonLdBlocks()
    expect(homeBlocks).toHaveLength(1)
    expect(homeBlocks[0]).toMatchObject({
      '@context': 'https://schema.org',
    })
    expect(homeBlocks[0]).toHaveProperty('@graph')
    const graph = (homeBlocks[0] as { '@graph': { name: string }[] })['@graph']
    expect(graph).toHaveLength(2)
    expect(graph.map((node) => node.name)).toEqual([
      'Paradise Gym Harlingen',
      'Paradise Gym McAllen',
    ])
    unmount()

    renderPage(<GalleryPage />)
    expect(jsonLdBlocks()).toEqual([])
    expect(
      screen.getByRole('heading', { level: 1, name: /inside paradise gym/i })
    ).toBeInTheDocument()
  })

  it('puts one Harlingen ExerciseGym on the Harlingen club page', () => {
    renderPage(<HarlingenPage />)
    const blocks = jsonLdBlocks()

    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({
      '@type': ['ExerciseGym', 'HealthClub', 'LocalBusiness'],
      name: 'Paradise Gym Harlingen',
      url: 'https://www.paradisegymofficial.com/harlingen',
      address: { streetAddress: '6201 FM 106 UNIT 16A' },
    })
    expect(blocks[0]).toHaveProperty('openingHoursSpecification')
  })

  it('puts one McAllen ExerciseGym on the McAllen page with hours', () => {
    renderPage(<McAllenPage />)
    const blocks = jsonLdBlocks()

    expect(blocks).toHaveLength(1)
    expect(blocks[0]).toMatchObject({
      '@type': ['ExerciseGym', 'HealthClub', 'LocalBusiness'],
      name: 'Paradise Gym McAllen',
      telephone: '956-328-5077',
      address: { streetAddress: '1001 N. Jackson Road' },
    })
    expect(blocks[0]).toHaveProperty('openingHoursSpecification')
    expect(JSON.stringify(blocks[0])).not.toMatch(
      /aggregateRating|reviewCount|latitude|longitude/i
    )
  })
})
