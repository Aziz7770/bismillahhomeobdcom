export const META_HOSTS = ["bismillahhomeobd.com", "www.bismillahhomeobd.com"];
export const META_PIXEL_ID = "2295398234343731";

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

export function canonicalUrl(pathname: string): string {
  return new URL(pathname, "https://bismillahhomeobd.com").href;
}

/** One guarded initialization and one browser-only PageView per document. */
export const META_BOOTSTRAP = `if(${JSON.stringify(META_HOSTS)}.includes(window.location.hostname)&&!window.fbq){!function(f,b,e,v,n,t,s){n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${META_PIXEL_ID}',{}, {agent:'lovable'});if(typeof crypto.randomUUID==='function')fbq('track','PageView',{}, {eventID:crypto.randomUUID()});}`;