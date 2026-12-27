/**
 * Instagram and Facebook open links in their own webviews, where the document
 * can be torn down mid-task and some APIs are missing. These helpers let
 * cosmetic DOM work fail quietly instead of throwing into React.
 */
export function safely(work: () => void): void {
  try {
    work()
  } catch {
    // Cosmetic or best-effort work: the page is usable without it.
  }
}

export function setRootStyle(property: string, value: string): void {
  safely(() => document.documentElement?.style?.setProperty(property, value))
}

export function toggleRootAttribute(name: string, on: boolean): void {
  safely(() => {
    if (on) document.documentElement?.setAttribute(name, '')
    else document.documentElement?.removeAttribute(name)
  })
}

/** Subscribes to a media query, including webviews without addEventListener. */
export function watchMedia(query: string, onMatch: (matches: boolean) => void): () => void {
  let stop = () => {}
  safely(() => {
    const media = window.matchMedia(query)
    const listener = () => onMatch(media.matches)
    listener()
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', listener)
      stop = () => media.removeEventListener('change', listener)
    } else {
      media.addListener?.(listener)
      stop = () => media.removeListener?.(listener)
    }
  })
  return stop
}
