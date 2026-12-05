<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Keep the single-browser completed-order marker in use-browser-order; persist only a boolean after successful delivery and guard both CTAs and checkout, because this browser-scoped convenience limit must not store customer details or be represented as server-side fraud protection.

- Keep the single-product offer page and its product information on the `/` route; the initial view is the customer-facing product page.
- Keep product imagery and logo as real files in public/images so they load on any host (self-hosted copies cannot serve Lovable CDN paths).
- Render hosted product videos through ProductVideo with an error/retry state so missing media never leaves an unexplained blank player.
- Render Facebook videos through FacebookVideo using resolved video permalinks and an external watch link, because share URLs redirect and cross-origin player restrictions cannot be detected reliably.
- Share checkout validation in a client-safe schema used by both the form and server function so accepted inputs cannot diverge.
- Order delivery success must not depend on browser or server analytics; use an explicitly validated query test code for Meta test events without marking ordinary orders as tests.

- Order delivery lives in src/lib/order-delivery.server.ts, shared by the server function and /api/public/order; checkout and Meta events post to the same-origin /api/public/* endpoints (server function as fallback), because the custom domain is served by Lovable and the lovable.app host 301-redirects to it, which breaks cross-origin preflight.
- Meta CAPI sending lives in src/lib/meta-capi.server.ts; Purchase is sent only by order delivery after Telegram succeeds, while browser-reported events go through a schema that rejects Purchase (self-hosted copies forward them to /api/public/meta-event) so a purchase cannot be faked or counted twice.
- Share domain guards and the inline Pixel bootstrap through meta-policy; check the originating merchant URL on the hosted CAPI relay, not its execution hostname, so preview traffic is excluded without breaking self-hosted orders.
- Suppress repeated browser Pixel calls by event name and ID within a document; keep the completed-order boolean as the reload guard so replay prevention stores no customer details.
- Keep a single anonymous pending order ID across checkout retries and use the confirmed order ID for both Purchase channels; the completed-order boolean prevents refresh replay, while durable server idempotency remains separate from browser convenience guards.

- Order delivery sends to Telegram directly when TELEGRAM_BOT_TOKEN is set (self-hosted, no Lovable dependency), else through the Lovable connector gateway, so the owner's Hostinger site keeps receiving orders without Lovable.
- Order spam limit lives in src/lib/order-abuse.server.ts: 5 orders per IP per 10 min, per server instance only, because Lovable has no shared rate-limit store.
