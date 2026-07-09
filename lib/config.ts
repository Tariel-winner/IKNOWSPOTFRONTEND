export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://fikret.app").replace(/\/$/, "");
export const apiBaseUrl = (process.env.API_BASE_URL ?? "https://api.tototopo.com").replace(/\/$/, "");
export const oneLinkBase = process.env.NEXT_PUBLIC_ONELINK_URL ?? "";
export const appStoreUrl = process.env.NEXT_PUBLIC_APP_STORE_URL ?? "https://apps.apple.com/app/id6752263168";

export function tripPageUrl(listingId: string | number, ref?: string) {
  const base = `${siteUrl}/t/${listingId}`;
  if (!ref) return base;
  return `${base}?ref=${encodeURIComponent(ref)}`;
}

export function oneLinkUrl(listingId: string | number, ref?: string) {
  if (!oneLinkBase) {
    return appStoreUrl;
  }
  const url = new URL(oneLinkBase);
  url.searchParams.set("listing_id", String(listingId));
  if (ref) url.searchParams.set("ref", ref);
  return url.toString();
}
