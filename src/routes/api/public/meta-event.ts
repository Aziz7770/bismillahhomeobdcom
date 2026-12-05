import { createFileRoute } from "@tanstack/react-router";
import { metaBrowserEventSchema, ORDER_VALUE_BDT } from "@/lib/meta-event-schema";

// Self-hosted copies (Hostinger) have no Meta token and forward ViewContent/InitiateCheckout here.
// Public by design: only those two event names are accepted; returns only ok.
const ALLOWED_ORIGINS = ["https://bismillahhomeobd.com", "https://www.bismillahhomeobd.com"];

const cors = (origin: string | null): Record<string, string> =>
  origin && ALLOWED_ORIGINS.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};

export const Route = createFileRoute("/api/public/meta-event")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { status: 204, headers: cors(request.headers.get("origin")) }),
      POST: async ({ request }) => {
        const headers = { "Content-Type": "application/json", ...cors(request.headers.get("origin")) };
        if (!ALLOWED_ORIGINS.includes(request.headers.get("origin") ?? "")) return new Response(JSON.stringify({ ok: false }), { status: 403, headers });
        let body: unknown;
        try { body = await request.json(); } catch { return new Response(JSON.stringify({ ok: false }), { status: 400, headers }); }
        const parsed = metaBrowserEventSchema.safeParse(body);
        if (!parsed.success) return new Response(JSON.stringify({ ok: false }), { status: 400, headers });
        const { sendMetaEvent } = await import("@/lib/meta-capi.server");
        const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
        const ok = await sendMetaEvent({ ...parsed.data, value: ORDER_VALUE_BDT }, { ip, ua: request.headers.get("user-agent") ?? undefined });
        return new Response(JSON.stringify({ ok }), { status: 200, headers });
      },
    },
  },
});
