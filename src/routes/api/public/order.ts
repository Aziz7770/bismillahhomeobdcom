import { createFileRoute } from "@tanstack/react-router";
import { orderSchema } from "@/lib/order-schema";

// Self-hosted copies (e.g. Hostinger) have no order credentials; their checkout
// forwards orders here. Public by design: input is validated, nothing is returned but ok/error.
const ALLOWED_ORIGINS = ["https://bismillahhomeobd.com", "https://www.bismillahhomeobd.com"];

const cors = (origin: string | null): Record<string, string> =>
  origin && ALLOWED_ORIGINS.includes(origin)
    ? { "Access-Control-Allow-Origin": origin, "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", Vary: "Origin" }
    : {};

export const Route = createFileRoute("/api/public/order")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { status: 204, headers: cors(request.headers.get("origin")) }),
      POST: async ({ request }) => {
        const headers = { "Content-Type": "application/json", ...cors(request.headers.get("origin")) };
        const origin = request.headers.get("origin");
        if (origin && !ALLOWED_ORIGINS.includes(origin) && origin !== new URL(request.url).origin) return new Response(JSON.stringify({ ok: false, error: "forbidden" }), { status: 403, headers });
        let body: unknown;
        try { body = await request.json(); } catch { return new Response(JSON.stringify({ ok: false, error: "invalid" }), { status: 400, headers }); }
        const parsed = orderSchema.safeParse(body);
        if (!parsed.success) return new Response(JSON.stringify({ ok: false, error: "invalid" }), { status: 400, headers });
        const { deliverOrder } = await import("@/lib/order-delivery.server");
        const ip = request.headers.get("cf-connecting-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined;
        const { allowOrderAttempt } = await import("@/lib/order-abuse.server");
        if (!allowOrderAttempt(ip ?? "unknown")) return new Response(JSON.stringify({ ok: false, error: "rate_limited" }), { status: 429, headers });
        const result = await deliverOrder(parsed.data, { ip, ua: request.headers.get("user-agent") ?? undefined });
        return new Response(JSON.stringify(result), { status: result.ok ? 200 : 502, headers });
      },
    },
  },
});
