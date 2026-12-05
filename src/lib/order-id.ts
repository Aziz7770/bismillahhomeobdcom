const PENDING_ORDER_KEY = "bismillah-pending-order-id";
let pendingOrderId: string | undefined;

/** Store only an anonymous ID, never the customer's delivery details. */
export function getOrderId(): string {
  try {
    const stored = sessionStorage.getItem(PENDING_ORDER_KEY);
    if (stored && /^[a-zA-Z0-9-]{8,64}$/.test(stored)) return stored;
  } catch { /* Storage can be unavailable in webviews. */ }
  pendingOrderId ??= typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 14)}`;
  try { sessionStorage.setItem(PENDING_ORDER_KEY, pendingOrderId); } catch { /* Optional storage. */ }
  return pendingOrderId;
}