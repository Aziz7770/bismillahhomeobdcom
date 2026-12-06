export const META_HOSTS = ["bismillahhomeobd.com", "www.bismillahhomeobd.com"];
export const META_PIXEL_ID = "2295398234343731";

// EU/EEA, UK, Switzerland and Canada require a choice the owner chose not to request.
const CONSENT_REGIONS = new Set([
  "AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IS", "IT", "LV", "LI", "LT", "LU", "MT", "NL", "NO", "PL", "PT", "RO", "SK", "SI", "ES", "SE",
  "GB", "CH", "CA",
]);

export type MetaClient = {
  ip?: string | undefined;
  ua?: string | undefined;
  country?: string | undefined;
  gpc?: boolean | undefined;
};

export function isMetaHost(hostname: string): boolean {
  return META_HOSTS.includes(hostname);
}

export function isMetaSource(sourceUrl?: string): boolean {
  if (!sourceUrl) return false;
  try {
    const url = new URL(sourceUrl);
    return url.protocol === "https:" && !url.port && isMetaHost(url.hostname);
  } catch { return false; }
}

/** Fail closed for unknown, Tor and consent-region visitors. */
export function isMetaRegionAllowed(country?: string | null): boolean {
  // Self-hosted (no Cloudflare): country header is absent; owner approved allowing unknown country.
  if (!country) return true;
  const code = country.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(code) && code !== "XX" && code !== "T1" && !CONSENT_REGIONS.has(code);
}

export function isMetaServerAllowed(client: MetaClient): boolean {
  return client.gpc !== true && isMetaRegionAllowed(client.country);
}

/** One request-metadata policy shared by both server functions and both public routes. */
export function metaClientFromHeaders(headers: Headers): MetaClient {
  return {
    ip: headers.get("cf-connecting-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined,
    ua: headers.get("user-agent") ?? undefined,
    country: headers.get("cf-ipcountry") ?? undefined,
    gpc: headers.get("sec-gpc") === "1",
  };
}

export function canonicalUrl(pathname: string): string {
  return new URL(pathname, "https://bismillahhomeobd.com").href;
}
