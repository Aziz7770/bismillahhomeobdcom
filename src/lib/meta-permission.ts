let cachedPermission: boolean | undefined;

function gpcEnabled() {
  return typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;
}

export function hasMetaPermission() {
  return cachedPermission === true && !gpcEnabled();
}

/** No region lookup and no delay: tracking is allowed unless the browser sends Global Privacy Control. */
export function resolveMetaPermission(): Promise<boolean> {
  cachedPermission = !gpcEnabled();
  return Promise.resolve(cachedPermission);
}

export function resetMetaPermissionForTests() {
  cachedPermission = undefined;
}
