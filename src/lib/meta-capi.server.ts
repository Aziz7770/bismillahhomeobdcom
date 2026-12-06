// Only dataset "combo set". Never send to any other dataset.
import { isMetaSource } from "./meta-policy";
const META_DATASET_ID = "2295398234343731";
const META_GRAPH_VERSION = "v27.0";

// A slow Meta response must not hold the order open; the same event_id is safe to resend.
const CAPI_TIMEOUT_MS = 8000;
const CAPI_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export type MetaServerEvent = {
  eventName: "ViewContent" | "InitiateCheckout" | "Purchase";
  eventId: string;
  sourceUrl?: string | undefined;
  fbp?: string | undefined;
  fbc?: string | undefined;
  externalId?: string | undefined;
  phone?: string | undefined;
  name?: string | undefined;
  district?: string | undefined;
  upazila?: string | undefined;
  value: number;
  testEventCode?: string | undefined;
};

async function sha256(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const normalizeName = (value: string) => value.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu, " ");
const normalizeLocation = (value: string) => normalizeName(value).replace(/[^\p{L}]/gu, "");

function normalizeBdPhone(value: string) {
  const digits = value.replace(/\D/g, "");
  const localDigits = digits.startsWith("880") ? digits.slice(3) : digits.replace(/^0/, "");
  return `880${localDigits}`;
}

/** Sends one event via Conversions API. Same event_id + event_name as the pixel → Meta counts it once. */
export async function sendMetaEvent(e: MetaServerEvent, client: { ip?: string | undefined; ua?: string | undefined }): Promise<boolean> {
  try {
    // The relay runs on Lovable, but the originating customer page must be on the merchant domain.
    if (!isMetaSource(e.sourceUrl)) return false;
    const token = process.env["META_CAPI_ACCESS_TOKEN"];
    if (!token) return false;
    const nameParts = e.name ? normalizeName(e.name).split(" ") : [];
    const firstName = nameParts[0];
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : undefined;
    const city = e.upazila ? normalizeLocation(e.upazila) : "";
    const state = e.district ? normalizeLocation(e.district) : "";
    const configuredTestCode = e.testEventCode ?? process.env["META_TEST_EVENT_CODE"];
    const testEventCode = configuredTestCode && /^TEST\d{1,20}$/.test(configuredTestCode) ? configuredTestCode : undefined;
    const event = {
      event_name: e.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: e.eventId,
      action_source: "website",
      ...(e.sourceUrl ? { event_source_url: e.sourceUrl } : {}),
      user_data: {
        ...(e.phone ? { ph: [await sha256(normalizeBdPhone(e.phone))] } : {}),
        ...(firstName ? { fn: [await sha256(firstName)] } : {}),
        ...(lastName ? { ln: [await sha256(lastName)] } : {}),
        ...(city ? { ct: [await sha256(city)] } : {}),
        ...(state ? { st: [await sha256(state)] } : {}),
        country: [await sha256("bd")],
        ...(client.ip ? { client_ip_address: client.ip } : {}),
        ...(client.ua ? { client_user_agent: client.ua } : {}),
        ...(e.fbp ? { fbp: e.fbp } : {}),
        ...(e.fbc ? { fbc: e.fbc } : {}),
        ...(e.externalId ? { external_id: [await sha256(e.externalId)] } : {}),
      },
      custom_data: {
        currency: "BDT",
        value: e.value,
        content_type: "product",
        content_ids: ["combo-pack"],
        contents: [{ id: "combo-pack", quantity: 1, item_price: e.value }],
        num_items: 1,
      },
    };
    const body = JSON.stringify({ data: [event], partner_agent: "lovable", ...(testEventCode ? { test_event_code: testEventCode } : {}) });
    const url = `https://graph.facebook.com/${META_GRAPH_VERSION}/${META_DATASET_ID}/events?access_token=${encodeURIComponent(token)}`;

    for (let attempt = 1; attempt <= CAPI_ATTEMPTS; attempt++) {
      try {
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          signal: AbortSignal.timeout(CAPI_TIMEOUT_MS),
        });
        if (res.ok) {
          const result = (await res.json()) as { events_received?: number };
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
