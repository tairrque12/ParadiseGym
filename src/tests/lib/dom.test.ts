import { afterEach, describe, expect, it, vi } from 'vitest'
import { safely, setRootStyle, toggleRootAttribute, watchMedia } from '@/lib/dom'

describe('in-app browser guards', () => {
  afterEach(() => vi.restoreAllMocks())

  it('survives a document whose root element or style is gone', () => {
    for (const root of [null, {}]) {
      vi.spyOn(document, 'documentElement', 'get').mockReturnValue(root as never)
      expect(() => setRootStyle('--header-height', '64px')).not.toThrow()
      expect(() => toggleRootAttribute('data-menu-open', true)).not.toThrow()
      vi.restoreAllMocks()
    }
  })

  it('swallows a torn-down webview bridge', () => {
    expect(() =>
      safely(() => {
        throw new Error('Java object is gone')
      })
    ).not.toThrow()
  })

  it('falls back when media queries lack addEventListener or are missing', () => {
    const addListener = vi.fn()
    const removeListener = vi.fn()
    vi.stubGlobal('matchMedia', () => ({ matches: true, addListener, removeListener }))
    const onMatch = vi.fn()
    watchMedia('(min-width: 1px)', onMatch)()
    expect(onMatch).toHaveBeenCalledWith(true)
    expect(removeListener).toHaveBeenCalledWith(addListener.mock.calls[0][0])

    vi.stubGlobal('matchMedia', undefined)
    expect(() => watchMedia('(min-width: 1px)', onMatch)()).not.toThrow()
    vi.unstubAllGlobals()
  })
})
