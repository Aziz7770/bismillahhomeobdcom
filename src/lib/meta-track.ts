import { sendBrowserMetaEvent } from "./meta-event.functions";
import { ORDER_VALUE_BDT } from "./meta-event-schema";
import { hasMetaPermission, resolveMetaPermission } from "./meta-permission";
import { fireTikTok } from "./tiktok-track";
import { isMetaHost, META_PIXEL_ID } from "./meta-policy";

const FALLBACK_URL = "/api/public/meta-event";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: ((...args: unknown[]) => void) | undefined;
  queue?: unknown[][] | undefined;
  push?: unknown;
  loaded?: boolean | undefined;
  version?: string | undefined;
};
type MetaWindow = Window & { fbq?: Fbq; _fbq?: Fbq };

const reportedPixelEvents = new Set<string>();
let initialPixelStarted = false;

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

/** Captures ordinary click/browser IDs only after the regional and GPC gate permits them. */
function ensureMetaIds() {
  let fbc = readCookie("_fbc");
  const fbclid = new URLSearchParams(window.location.search).get("fbclid")?.trim();
  if (fbclid && (!fbc || !fbc.endsWith(`.${fbclid}`))) { fbc = buildFbc(fbclid); writeCookie("_fbc", fbc); }
  let fbp = readCookie("_fbp");
  if (!fbp) { fbp = buildFbp(); writeCookie("_fbp", fbp); }
  return { fbp, fbc };
}

export function metaContext(): { testEventCode?: string | undefined; fbp?: string | undefined; fbc?: string | undefined; sourceUrl?: string | undefined } {
  const testCode = new URLSearchParams(window.location.search).get("meta_test_code");
  const testEventCode = testCode && /^TEST\d{1,20}$/.test(testCode) ? testCode : undefined;
  if (!isMetaHost(window.location.hostname) || !hasMetaPermission()) return testEventCode ? { testEventCode } : {};
  return {
    testEventCode,
    ...ensureMetaIds(),
    sourceUrl: `${window.location.origin}${window.location.pathname}`,
  };
}

/** Fires the pixel event once (unless testing); returns false if permission or the pixel is unavailable. */
export function firePixel(eventName: string, eventId: string, testEventCode?: string, userData?: Record<string, string>) {
  try {
    if (!isMetaHost(window.location.hostname) || !hasMetaPermission()) return false;
    if (testEventCode) return true;
    const key = `${eventName}:${eventId}`;
    if (reportedPixelEvents.has(key)) return true;
    const fbq = (window as MetaWindow).fbq;
    if (!fbq) return false;
    if (userData && eventName === "Purchase") fbq("init", META_PIXEL_ID, userData);
    fbq("track", eventName, eventName === "PageView" ? {} : { currency: "BDT", value: ORDER_VALUE_BDT, ...(eventName === "Purchase" ? { order_id: eventId } : {}), content_type: "product", content_ids: ["combo-pack"], contents: [{ id: "combo-pack", quantity: 1, item_price: ORDER_VALUE_BDT }], num_items: 1 }, { eventID: eventId });
    fireTikTok(eventName, eventId);
    reportedPixelEvents.add(key);
    return true;
  } catch { return false; }
}

function installPixel() {
  const win = window as MetaWindow;
  if (win.fbq) return win.fbq;
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue?.push(args);
  } as Fbq;
  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = "2.0";
  win.fbq = fbq;
  win._fbq = fbq;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  const firstScript = document.getElementsByTagName("script")[0];
  if (firstScript?.parentNode) firstScript.parentNode.insertBefore(script, firstScript);
  else document.head.appendChild(script);
  return fbq;
}

/** Delays a successful outcome's browser event until permission resolves, without blocking checkout. */
export async function firePixelWhenPermitted(eventName: string, eventId: string, testEventCode?: string, userData?: Record<string, string>) {
  try {
    if (!(await resolveMetaPermission())) return false;
    return firePixel(eventName, eventId, testEventCode, userData);
  } catch { return false; }
}

/** Loads one Pixel and emits the first PageView only after permission resolves. */
export async function initializeMeta() {
  try {
    if (initialPixelStarted || !isMetaHost(window.location.hostname) || typeof crypto.randomUUID !== "function") return;
    if (!(await resolveMetaPermission()) || initialPixelStarted) return;
    initialPixelStarted = true;
    if ((window as MetaWindow).fbq) return;
    const fbq = installPixel();
    fbq("init", META_PIXEL_ID, {}, { agent: "lovable" });
    void trackMetaEvent("PageView");
  } catch { /* Analytics must never break the page. */ }
}

/** ViewContent / InitiateCheckout via pixel AND CAPI with one shared event_id. */
export async function trackMetaEvent(eventName: "PageView" | "ViewContent" | "InitiateCheckout") {
  try {
    if (!isMetaHost(window.location.hostname) || typeof crypto.randomUUID !== "function") return;
    if (!(await resolveMetaPermission())) return;
    const eventId = crypto.randomUUID();
    const ctx = metaContext();
    firePixel(eventName, eventId, ctx.testEventCode);
    const payload = { eventName, event_id: eventId, ...ctx };
    const postHosted = () => fetch(FALLBACK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload), keepalive: true });
    if (!/(\.lovable\.app|localhost|127\.0\.0\.1)$/.test(window.location.hostname)) { await postHosted(); return; }
    const r = await sendBrowserMetaEvent({ data: payload }).catch(() => ({ ok: false as const, error: "not_configured" as const }));
    if (!r.ok && "error" in r && r.error === "not_configured") await postHosted();
  } catch { /* Analytics must never break the page. */ }
}

export function resetMetaTrackingForTests() {
  reportedPixelEvents.clear();
  initialPixelStarted = false;
}
