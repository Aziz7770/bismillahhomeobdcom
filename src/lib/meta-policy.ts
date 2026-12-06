export const META_HOSTS = ["bismillahhomeobd.com", "www.bismillahhomeobd.com"];
export const META_PIXEL_ID = "2295398234343731";

export type MetaClient = {
  ip?: string | undefined;
  ua?: string | undefined;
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

/** Customers are Bangladeshi only (ads are geo-targeted), so there is no region check: only Global Privacy Control blocks sending. */
export function isMetaServerAllowed(client: MetaClient): boolean {
  return client.gpc !== true;
}

/** One request-metadata policy shared by both server functions and both public routes. */
export function metaClientFromHeaders(headers: Headers): MetaClient {
  return {
    ip: headers.get("cf-connecting-ip") ?? headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? undefined,
    ua: headers.get("user-agent") ?? undefined,
    gpc: headers.get("sec-gpc") === "1",
  };
}

export function canonicalUrl(pathname: string): string {
  return new URL(pathname, "https://bismillahhomeobd.com").href;
}
