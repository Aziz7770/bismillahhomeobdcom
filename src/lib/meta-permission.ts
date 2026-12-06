import { isMetaRegionAllowed } from "./meta-policy";

let cachedPermission: boolean | undefined;
let pendingPermission: Promise<boolean> | undefined;

function gpcEnabled() {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function hasMetaPermission() {
  return cachedPermission === true && !gpcEnabled();
}

/** One fail-closed region lookup per page visit; no banner and no identifier storage. */
export function resolveMetaPermission(): Promise<boolean> {
  if (gpcEnabled()) {
    cachedPermission = false;
    return Promise.resolve(false);
  }
  if (cachedPermission !== undefined) return Promise.resolve(hasMetaPermission());
  if (pendingPermission) return pendingPermission;

  pendingPermission = (async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 2000);
    try {
      const response = await fetch("/cdn-cgi/trace", { cache: "no-store", signal: controller.signal });
      // Self-hosted (no Cloudflare): /cdn-cgi/trace is absent, so the region is unknown; owner approved allowing tracking here.
      if (!response.ok) return true;
      const fields = new Map(
        (await response.text()).split("\n").map((line) => line.split("=", 2)).filter((parts): parts is [string, string] => parts.length === 2),
      );
      return fields.get("h") !== window.location.hostname || isMetaRegionAllowed(fields.get("loc"));
    } catch {
      return false;
    } finally {
      window.clearTimeout(timeout);
    }
  })();

  return pendingPermission.then((allowed) => {
    cachedPermission = allowed && !gpcEnabled();
    pendingPermission = undefined;
    return cachedPermission;
  });
}

export function resetMetaPermissionForTests() {
  cachedPermission = undefined;
  pendingPermission = undefined;
}
