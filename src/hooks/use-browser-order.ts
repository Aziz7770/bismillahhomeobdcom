import { useEffect, useState } from "react";

const ORDER_KEY = "bismillah-order-completed";
const ORDER_EVENT = "bismillah-order-completed";

// This is a browser convenience guard, not customer identity or server authorization.
export function hasBrowserOrder(): boolean {
  try { return window.localStorage.getItem(ORDER_KEY) === "1"; } catch { return false; }
}

export function markBrowserOrder(): void {
  try { window.localStorage.setItem(ORDER_KEY, "1"); } catch { /* Storage may be blocked. */ }
  window.dispatchEvent(new Event(ORDER_EVENT));
}

export function useBrowserOrder() {
  const [locked, setLocked] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const sync = () => { setLocked(hasBrowserOrder()); setReady(true); };
    const completed = () => { setLocked(true); setReady(true); };
    sync();
    window.addEventListener("storage", sync);
    window.addEventListener(ORDER_EVENT, completed);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(ORDER_EVENT, completed);
    };
  }, []);
  return { locked, ready };
}