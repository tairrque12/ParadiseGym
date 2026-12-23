import Image from 'next/image'

/**
 * Landing page opening: the room is dark, the LED strip in the photo switches
 * on, the gym lights strike, and the photo lifts away.
 *
 * The page underneath is always in the HTML. The inline script shows the
 * overlay before first paint, once per browser session, and never for reduced
 * motion. Any tap, key or scroll skips it, and it works without React.
 *
 * Taps end it on click, not pointerdown: removing the overlay mid-tap would let
 * the same tap open the gym door underneath. Swipes end it on scroll for the same
 * reason: a finger that wobbles sends touchmove and then still clicks.
 */
const LENGTH_MS = 2600

const INTRO_SCRIPT = `(function(){try{
if(sessionStorage.getItem('pg-lights')||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
sessionStorage.setItem('pg-lights','1');
var r=document.documentElement,events=['click','keydown','wheel','scroll'];
function end(){r.removeAttribute('data-lights');events.forEach(function(e){removeEventListener(e,end,true)})}
r.setAttribute('data-lights','');
events.forEach(function(e){addEventListener(e,end,{passive:true,capture:true})});
setTimeout(end,${LENGTH_MS});
}catch(e){}})()`

/** The strip's end points in the 791 x 1024 photo. */
const STRIP = { x1: 44, y1: 528.7, x2: 793, y2: 251 }

export function LightsOn() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: INTRO_SCRIPT }} />
      <div aria-hidden data-testid="lights-on" className="lights-on">
        <div className="lights-room">
          {/* Same source and sizes as the McAllen door, so it is one download */}
          <Image
            src="/images/gallery/dumbbell-rack.png"
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 58vw, 100vw"
            className="photo-floor object-cover"
          />
          <div className="lights-dark" />
          <svg viewBox="0 0 791 1024" className="absolute inset-0 size-full">
            <g className="lights-strip" strokeLinecap="round">
              {/* Stacked faint strokes stand in for a blur, which stutters on phones */}
              {[44, 34, 25, 18, 12, 7].map((width) => (
                <line key={width} {...STRIP} pathLength={1} strokeWidth={width} opacity={0.07} />
              ))}
              <line {...STRIP} pathLength={1} strokeWidth={3.5} />
            </g>
          </svg>
        </div>
      </div>
    </>
  )
}
