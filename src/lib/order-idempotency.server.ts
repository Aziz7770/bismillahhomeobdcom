import type { DeliveryResult } from "./order-delivery.server";

// Best-effort per-process guard: one order ID is delivered once even when the browser
// retries after a lost response. It is not a durable database record, so a server restart
// or a second instance can still accept a repeat of an order ID it has never seen.
const TTL_MS = 30 * 60 * 1000;
const MAX_ENTRIES = 500;

const settled = new Map<string, { result: DeliveryResult; at: number }>();
const pending = new Map<string, Promise<DeliveryResult>>();

function prune(now: number) {
  for (const [id, entry] of settled) {
    if (now - entry.at > TTL_MS) settled.delete(id);
  }
  while (settled.size > MAX_ENTRIES) {
    const oldest = settled.keys().next().value;
    if (oldest === undefined) break;
    settled.delete(oldest);
  }
}

/** Returns the previous outcome for an order ID that was already delivered or is being delivered now. */
export async function oncePerOrder(orderId: string | undefined, run: () => Promise<DeliveryResult>): Promise<DeliveryResult> {
  if (!orderId) return run();
  prune(Date.now());

  const done = settled.get(orderId);
  if (done) {
    done.at = Date.now();
    return done.result;
  }

  const running = pending.get(orderId);
  if (running) return running;

  const promise = run().then(
    (result) => {
      pending.delete(orderId);
      // Only a confirmed delivery is remembered; a failed one stays retryable by the customer.
      if (result.ok) settled.set(orderId, { result, at: Date.now() });
      return result;
    },
    (error: unknown) => {
      pending.delete(orderId);
      throw error;
    },
  );

  pending.set(orderId, promise);
  return promise;
}

/** Test seam: forget every remembered order ID. */
export function resetOrderDedupe() {
  settled.clear();
  pending.clear();
}
