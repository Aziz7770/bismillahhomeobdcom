// Only dataset "combo set". Never send to any other dataset.
import { isMetaSource } from "./meta-policy";
const META_DATASET_ID = "2295398234343731";

export type MetaServerEvent = {
  eventName: "ViewContent" | "InitiateCheckout" | "Purchase";
  eventId: string;
  sourceUrl?: string | undefined;
  fbp?: string | undefined;
  fbc?: string | undefined;
  externalId?: string | undefined;
  phone?: string | undefined;
  value: number;
  testEventCode?: string | undefined;
};

async function sha256(v: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Sends one event via Conversions API. Same event_id + event_name as the pixel → Meta counts it once. */
export async function sendMetaEvent(e: MetaServerEvent, client: { ip?: string | undefined; ua?: string | undefined }): Promise<boolean> {
  try {
    // The relay runs on Lovable, but the originating customer page must be on the merchant domain.
    if (!isMetaSource(e.sourceUrl)) return false;
    const token = process.env["META_CAPI_ACCESS_TOKEN"];
    if (!token) return false;
    const event = {
      event_name: e.eventName,
      event_time: Math.floor(Date.now() / 1000),
      event_id: e.eventId,
      action_source: "website",
      ...(e.sourceUrl ? { event_source_url: e.sourceUrl } : {}),
      user_data: {
        ...(e.phone ? { ph: [await sha256("88" + e.phone)] } : {}),
        country: [await sha256("bd")],
        ...(client.ip ? { client_ip_address: client.ip } : {}),
        ...(client.ua ? { client_user_agent: client.ua } : {}),
        ...(e.fbp ? { fbp: e.fbp } : {}),
        ...(e.fbc ? { fbc: e.fbc } : {}),
        ...(e.externalId ? { external_id: [await sha256(e.externalId)] } : {}),
      },
      custom_data: { currency: "BDT", value: e.value, content_type: "product", content_ids: ["combo-pack"], num_items: 1 },
    };
    const res = await fetch(`https://graph.facebook.com/v21.0/${META_DATASET_ID}/events?access_token=${encodeURIComponent(token)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ data: [event], partner_agent: "lovable", ...(e.testEventCode ? { test_event_code: e.testEventCode } : {}) }),
    });
    if (!res.ok) { console.error(`Meta CAPI ${e.eventName} failed [${res.status}]`, (await res.text()).slice(0, 300)); return false; }
    const result = (await res.json()) as { events_received?: number };
    return result.events_received === 1;
  } catch {
    console.error("Meta CAPI delivery failed");
    return false;
  }
}
