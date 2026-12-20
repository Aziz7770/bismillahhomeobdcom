// Only dataset "combo set". Never send to any other dataset.
import { metaGeo } from "./bd-geo";
import { isMetaServerAllowed, isMetaSource, type MetaClient } from "./meta-policy";
const META_DATASET_ID = "2295398234343731";
const META_GRAPH_VERSION = "v27.0";

// A slow Meta response must not hold the order open; the same event_id is safe to resend.
const CAPI_TIMEOUT_MS = 8000;
const CAPI_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type MetaServerEvent = {
  eventName: "PageView" | "ViewContent" | "InitiateCheckout" | "Purchase";
  eventId: string;
  sourceUrl?: string | undefined;
  fbp?: string | undefined;
  fbc?: string | undefined;
  value: number;
  testEventCode?: string | undefined;
  customer?: { name?: string | undefined; phone?: string | undefined; district?: string | undefined; upazila?: string | undefined } | undefined;
};

const normText = (v?: string) => (v ?? "").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
function normPhoneBD(v?: string) {
  let d = (v ?? "").replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.startsWith("880")) return d;
  if (d.startsWith("0")) d = d.slice(1);
  return d ? "880" + d : "";
}
async function customerUserData(c: MetaServerEvent["customer"]) {
  const out: Record<string, string[]> = {};
  if (!c) return out;
  const h = async (v: string) => (v ? [await sha256(v)] : undefined);
  const ph = normPhoneBD(c.phone);
  if (ph.length >= 12) { out["ph"] = [await sha256(ph)]; out["external_id"] = [await sha256(ph)]; }
  const parts = (c.name ?? "").trim().split(/\s+/).filter(Boolean);
  const fn = normText(parts[0]);
  const ln = normText(parts.length > 1 ? parts[parts.length - 1] : "");
  const fnH = await h(fn); if (fnH) out["fn"] = fnH;
  const lnH = await h(ln); if (lnH) out["ln"] = lnH;
  // Meta matches English place names: send the English district as city and its division as state (see bd-geo.ts).
  const geo = metaGeo(c.district);
  const ctH = await h(geo.ct ?? ""); if (ctH) out["ct"] = ctH;
  const stH = await h(geo.st ?? ""); if (stH) out["st"] = stH;
  return out;
}

async function sha256(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Sends one permitted ordinary event; customer matching requires explicit advertising acceptance. */
export async function sendMetaEvent(e: MetaServerEvent, client: MetaClient): Promise<boolean> {
  try {
    // Verify the originating merchant page and the latest request's region/GPC on every send.
    if (!isMetaSource(e.sourceUrl) || !isMetaServerAllowed(client)) return false;
    const token = process.env["META_CAPI_ACCESS_TOKEN"];
    if (!token) return false;
    const configuredTestCode = e.testEventCode ?? process.env["META_TEST_EVENT_CODE"];
    const testEventCode = configuredTestCode && /^TEST\d{1,20}$/.test(configuredTestCode) ? configuredTestCode : undefined;
    const event = {
      event_name: e.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: e.eventId,
      action_source: "website",
      ...(e.sourceUrl ? { event_source_url: e.sourceUrl } : {}),
      user_data: {
        country: [await sha256("bd")],
...(await customerUserData(e.customer)),
        ...(client.ip ? { client_ip_address: client.ip } : {}),
        ...(client.ua ? { client_user_agent: client.ua } : {}),
        ...(e.fbp ? { fbp: e.fbp } : {}),
        ...(e.fbc ? { fbc: e.fbc } : {}),
      },
      custom_data: {
        currency: "BDT",
        value: e.value,
        ...(e.eventName === "Purchase" ? { order_id: e.eventId } : {}),
        content_type: "product",
        content_ids: ["combo-pack"],
        contents: [{ id: "combo-pack", quantity: 1, item_price: e.value }],
        num_items: 1,
      },
    };
    const body = JSON.stringify({ data: [event], partner_agent: "lovable", ...(testEventCode ? { test_event_code: testEventCode } : {}) });
    const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_DATASET_ID}/events?access_token=${encodeURIComponent(token)}`;

    for (let attempt = 1; attempt <= CAPI_ATTEMPTS; attempt++) {
      if (!isMetaServerAllowed(client)) return false;
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: AbortSignal.timeout(CAPI_TIMEOUT_MS),
        });
        if (res.ok) {
          const result = (await res.json()) as { events_received?: number; fbtrace_id?: string; messages?: string[] };
      const ipPrivate = !client.ip || /^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1|fc|fd)/i.test(client.ip);
      console.log(`Meta CAPI ${e.eventName} accepted`, JSON.stringify({ received: result.events_received, trace: result.fbtrace_id, test: !!testEventCode, keys: Object.keys(event.user_data), ipPresent: !!client.ip, ipPrivateOrMissing: ipPrivate, msgs: result.messages }));
          return result.events_received === 1;
        }
        console.error(`Meta CAPI ${e.eventName} failed [${res.status}]`, (await res.text()).slice(0, 300));
        if (attempt < CAPI_ATTEMPTS && (res.status === 429 || res.status >= 500)) {
          await sleep(RETRY_DELAY_MS * attempt);
          continue;
        }
        return false;
      } catch {
        console.error(`Meta CAPI delivery failed on attempt ${attempt}`);
        if (attempt < CAPI_ATTEMPTS) {
          await sleep(RETRY_DELAY_MS * attempt);
          continue;
        }
        return false;
      }
    }
    return false;
  } catch {
    console.error("Meta CAPI delivery failed");
    return false;
  }
}
