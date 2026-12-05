# Meta deduplication verification — 2026-12-05

- Existing dataset: 2295398234343731; no new conversion definition or dataset.
- ViewContent and InitiateCheckout use one browser UUID as Pixel eventID and hosted request event_id; validation preserves it as CAPI event_id.
- Purchase uses a stable anonymous checkout order ID, shared across retries and both channels. It is emitted only after Telegram succeeds, never by the public browser-event endpoint or receipt-page render.
- The completed-order boolean prevents refresh replay. Anonymous pending order ID is session-scoped and contains no delivery details. This is not durable server order idempotency: concurrent requests or lost responses can still deliver twice; Meta deduplicates matching event name/ID within its 48-hour window.
- Pixel initialization, browser identifier collection, and browser events allow only bismillahhomeobd.com and www.bismillahhomeobd.com. Hosted CAPI validates the original HTTPS merchant page URL, not the relay execution hostname. Origin checks are a traffic boundary, not caller authentication.
- Removed unconditional no-JavaScript Pixel image, which could bypass the hostname guard.
- The app has no index.html; its inline initialization lives in the root document shell.
- Canonicals and og:url point to https://bismillahhomeobd.com/ and /checkout in their respective leaf heads.
- PageView remains browser-only with a UUID for each page view. Requested PageView CAPI expansion is withheld because the health-product context is sensitive; existing tracking was narrowed rather than expanded.
- 36 regression tests passed. Preview checkout delivered a labeled TEST67012 test order (do not fulfill), showed success, retained completion after reload, emitted no Meta requests, and had no runtime errors. Both canonicals were observed in rendered DOM.
- Latest automated build status: OK. Merchant-domain live receipt, Meta deduplication, consent gating and provider restrictions were not verified by this revision. Existing consent/matching compliance gaps remain; no new matching fields were added.
- Publish the relay changes and upload the updated app to Hostinger before expecting live changes. Preserve the owner's uploaded videos.

Compliance reminder: retain consent evidence, check Events Manager dataset restrictions, accept Meta Business Tools Terms, disclose Meta sharing, and provide a withdrawal route. Consent or hashing does not make sensitive health events eligible.