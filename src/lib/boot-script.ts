import { PROMO_ENDS_AT } from '@/lib/promo'

declare global {
  interface Window {
    /** Set once the menu button is interactive. */
    __pgMenuReady?: boolean
    /** The menu button was tapped before that. */
    __pgMenuTapped?: boolean
  }
}

/**
 * Runs before first paint, on every page:
 * - Hides the dated offer in HTML that was cached before the offer ended.
 * - Remembers a tap on the menu button that lands before React is ready, so the
 *   first tap opens the menu on slow phones and in-app browsers.
 */
export const BOOT_SCRIPT = `(function(){try{
var w=window,d=document;
if(d.documentElement&&Date.now()>=${Date.parse(PROMO_ENDS_AT)})d.documentElement.setAttribute('data-promo-over','');
d.addEventListener('click',function(e){
var t=e.target;
if(!w.__pgMenuReady&&t&&t.closest&&t.closest('[data-testid="mobile-menu-button"]'))w.__pgMenuTapped=true;
},true);
}catch(e){}})()`
