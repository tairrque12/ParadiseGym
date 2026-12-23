import type { LocationId } from '@/lib/locations'

/** Keeps the lowercase c in McAllen when the sign lettering is set in capitals. */
export function CityName({ id }: { id: LocationId }) {
  if (id === 'harlingen') return <>Harlingen</>
  return (
    <>
      M<span className="normal-case">c</span>Allen
    </>
  )
}
