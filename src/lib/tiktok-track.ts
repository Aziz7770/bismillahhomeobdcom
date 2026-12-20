import { ORDER_VALUE_BDT } from "./meta-event-schema";

export const TIKTOK_PIXEL_ID = "DCK2OMBC77UFIGPBV5B0";

type Ttq = {
  track: (event: string, props?: Record<string, unknown>, opts?: Record<string, unknown>) => void;
  page: () => void;
};
type TtqWindow = Window & { ttq?: Ttq };

/** Official TikTok base code (without the automatic ttq.page(); PageView is sent by fireTikTok). */
const TIKTOK_BASE_CODE = `!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(
var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script")
;n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load("${TIKTOK_PIXEL_ID}");
}(window, document, "ttq");`;

function installTikTok(): Ttq | undefined {
  const win = window as TtqWindow;
  if (win.ttq) return win.ttq;
  const script = document.createElement("script");
  script.text = TIKTOK_BASE_CODE;
  document.head.appendChild(script);
  return win.ttq;
}

/**
 * Mirrors a Meta pixel event to TikTok. Call only after the regional/GPC permission gate has
 * allowed tracking (firePixel already checks this), so TikTok never loads without permission.
 */
export function fireTikTok(eventName: string, eventId: string) {
  try {
    const ttq = installTikTok();
    if (!ttq) return;
    if (eventName === "PageView") {
      ttq.page();
      return;
    }
    ttq.track(
      eventName,
      {
        currency: "BDT",
        value: ORDER_VALUE_BDT,
        content_type: "product",
        contents: [{ content_id: "combo-pack", quantity: 1, price: ORDER_VALUE_BDT }],
      },
      { event_id: eventId },
    );
  } catch {
    /* Analytics must never break the page. */
  }
}
