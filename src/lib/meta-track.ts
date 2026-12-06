import { sendBrowserMetaEvent } from "./meta-event.functions";
import { ORDER_VALUE_BDT } from "./meta-event-schema";
import { isMetaHost } from "./meta-policy";

const FALLBACK_URL = "/api/public/meta-event";

type Fbq = (...a: unknown[]) => void;
const reportedPixelEvents = new Set<string>();

const TWO_YEARS = 60 * 60 * 24 * 730;
const randomDigits = () => String(Math.floor(Math.random() * 1e10)).padStart(10, "0");

/** Meta's documented _fbc format, built from the ad click ID in the landing URL. */
export function buildFbc(fbclid: string, now = Date.now()) { return `fb.1.${now}.${fbclid}`; }
/** Meta's documented _fbp format; the pixel reuses an existing valid _fbp cookie. */
export function buildFbp(now = Date.now(), rand = randomDigits()) { return `fb.1.${now}.${rand}`; }

function readCookie(n: string) {
  try { return document.cookie.match(new RegExp(`(?:^|; )${n}=([^;]*)`))?.[1]; } catch { return undefined; }
}
function writeCookie(n: string, v: string) {
  try { document.cookie = `${n}=${v}; Max-Age=${TWO_YEARS}; Path=/; SameSite=Lax`; } catch { /* cookies blocked */ }
}

/**
 * Fills the click ID / browser ID ourselves when the pixel has not set them yet (slow load, blocked
 * pixel, in-app browser), so server events still carry them. Also keeps a random, anonymous browser
 * ID as external_id. No customer details are stored.
 */
function ensureMetaIds() {
  let fbc = readCookie("_fbc");
  const fbclid = new URLSearchParams(window.location.search).get("fbclid")?.trim();
  if (fbclid && (!fbc || !fbc.endsWith(`.${fbclid}`))) { fbc = buildFbc(fbclid); writeCookie("_fbc", fbc); }
  let fbp = readCookie("_fbp");
  if (!fbp) { fbp = buildFbp(); writeCookie("_fbp", fbp); }
  let externalId: string | undefined;
  try {
    externalId = window.localStorage.getItem("bh_eid") ?? undefined;
    if (!externalId) { externalId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`; window.localStorage.setItem("bh_eid", externalId); }
  } catch { externalId = readCookie("bh_eid"); if (!externalId) { externalId = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`; writeCookie("bh_eid", externalId); } }
  return { fbp, fbc, externalId };
}

export function metaContext(): { testEventCode?: string | undefined; fbp?: string | undefined; fbc?: string | undefined; externalId?: string | undefined; sourceUrl?: string | undefined } {
  const testCode = new URLSearchParams(window.location.search).get("meta_test_code");
  const testEventCode = testCode && /^TEST\d{1,20}$/.test(testCode) ? testCode : undefined;
  if (!isMetaHost(window.location.hostname)) return testEventCode ? { testEventCode } : {};
  return {
    testEventCode,
    ...ensureMetaIds(),
    sourceUrl: `${window.location.origin}${window.location.pathname}`,
  };
}

/** Fires the pixel event once (unless testing); returns false if the pixel threw. */
export function firePixel(eventName: string, eventId: string, testEventCode?: string) {
  try {
    if (!isMetaHost(window.location.hostname)) return false;
    if (testEventCode) return true;
    const key = `${eventName}:${eventId}`;
    if (reportedPixelEvents.has(key)) return true;
    const fbq = (window as unknown as { fbq?: Fbq }).fbq;
    if (!fbq) return false;
    fbq("track", eventName, eventName === "PageView" ? {} : { currency: "BDT", value: ORDER_VALUE_BDT, content_type: "product", content_ids: ["combo-pack"], contents: [{ id: "combo-pack", quantity: 1, item_price: ORDER_VALUE_BDT }], num_items: 1 }, { eventID: eventId });
    reportedPixelEvents.add(key);
    return true;
  } catch { return false; }
}

/**
 * ViewContent / InitiateCheckout via pixel AND Conversions API with one shared event_id,
 * so Meta keeps whichever arrives and drops the duplicate. Never throws.
 */
export async function trackMetaEvent(eventName: "ViewContent" | "InitiateCheckout") {
  try {
    if (!isMetaHost(window.location.hostname) || typeof crypto.randomUUID !== "function") return;
    const eventId = crypto.randomUUID();
    const ctx = metaContext();
    firePixel(eventName, eventId, ctx.testEventCode);
    const payload = { eventName, event_id: eventId, ...ctx };
    const postHosted = () => fetch(FALLBACK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true });
    // Own domain (Hostinger): its server has no Meta token and sits behind the host's bot check, so go straight to the hosted endpoint.
    if (!/(\.lovable\.app|localhost|127\.0\.0\.1)$/.test(window.location.hostname)) { await postHosted(); return; }
    const r = await sendBrowserMetaEvent({ data: payload }).catch(() => ({ ok: false as const, error: "not_configured" as const }));
    if (!r.ok && "error" in r && r.error === "not_configured") await postHosted();
  } catch { /* Analytics must never break the page. */ }
}
