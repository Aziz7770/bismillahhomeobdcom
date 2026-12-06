import { createFileRoute } from "@tanstack/react-router";

// Owner-only order list, protected by ADMIN_PASSWORD. The logic lives in a server-only module.
const clientIp = (request: Request) => (request.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";

export const Route = createFileRoute("/admin-orders")({
  server: {
    handlers: {
      GET: async ({ request }) => (await import("@/lib/admin-orders.server")).handleGet(request),
      POST: async ({ request }) => (await import("@/lib/admin-orders.server")).handlePost(request, clientIp(request)),
    },
  },
});
