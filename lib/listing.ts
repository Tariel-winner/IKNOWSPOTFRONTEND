import { apiBaseUrl } from "./config";

/** Web-facing listing card — mapped from Paopao `GET /v1/post?id=` (`PostFormated`). */
export type PublicListing = {
  id: number;
  title: string;
  description?: string;
  host_name: string;
  host_username?: string;
  host_image?: string;
  location_city?: string;
  location_state?: string;
  service_type?: string;
  price_cents: number;
  currency?: string;
  price_unit?: string;
  average_rating?: number;
  review_count?: number;
  service_tags?: string[];
  route_stops?: string[];
  image_urls?: string[];
  duration_minutes?: number;
  max_guests?: number;
  listing_status?: string;
  is_bookable?: boolean;
};

type ApiEnvelope<T> = {
  code: number;
  msg?: string;
  data?: T | null;
};

type PostContent = {
  content: string;
  type: number;
  sort: number;
};

type PostUser = {
  username: string;
  nickname?: string;
  avatar?: string;
};

type PostDetail = {
  id: number;
  title?: string | null;
  description?: string | null;
  attachment_price?: number;
  currency?: string | null;
  price_unit?: string | null;
  average_rating?: number | null;
  review_count?: number | null;
  service_type?: string | null;
  service_tags?: string[] | null;
  route_stops?: string[] | null;
  duration_minutes?: number | null;
  max_guests?: number | null;
  listing_status?: string | null;
  is_bookable?: boolean | null;
  location_city?: string | null;
  location_state?: string | null;
  user: PostUser;
  contents?: PostContent[] | null;
};

const CONTENT_TITLE = 1;
const CONTENT_TEXT = 2;
const CONTENT_IMAGE = 3;

export function listingAcceptsBooking(listing: PublicListing): boolean {
  if (listing.is_bookable === false) return false;
  const status = (listing.listing_status ?? "active").toLowerCase();
  return status === "active";
}

export function formatPrice(listing: PublicListing): string | null {
  if (!listing.price_cents || listing.price_cents <= 0) return null;
  const amount = listing.price_cents / 100;
  const symbol =
    listing.currency?.toUpperCase() === "EUR"
      ? "€"
      : listing.currency?.toUpperCase() === "GBP"
        ? "£"
        : "$";
  const unit = listing.price_unit?.trim() || "session";
  const formatted = Number.isInteger(amount) ? amount.toFixed(0) : amount.toFixed(2);
  return `From ${symbol}${formatted} / ${unit}`;
}

export function formatDuration(minutes?: number): string | null {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `${minutes} min`;
  if (minutes % 60 === 0) {
    const h = minutes / 60;
    return h === 1 ? "1 hr" : `${h} hr`;
  }
  if (minutes < 24 * 60) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m ? `${h} hr ${m} min` : `${h} hr`;
  }
  const days = Math.round(minutes / (24 * 60));
  return days === 1 ? "1 day" : `${days} days`;
}

export function cityLine(listing: PublicListing): string | null {
  const city = listing.location_city?.trim();
  const state = listing.location_state?.trim();
  if (city && state) return `${city}, ${state}`;
  return city || state || null;
}

function imageUrlsFromContents(contents: PostContent[]): string[] {
  return contents
    .slice()
    .sort((a, b) => a.sort - b.sort)
    .filter((c) => c.type === CONTENT_IMAGE && c.content.trim())
    .map((c) => c.content.trim())
    .slice(0, 4);
}

function mapPostToPublicListing(post: PostDetail): PublicListing {
  const contents = post.contents ?? [];
  const titleContent = contents.find((c) => c.type === CONTENT_TITLE)?.content.trim();
  const textContent = contents.find((c) => c.type === CONTENT_TEXT)?.content.trim();
  const apiTitle = post.title?.trim() ?? "";
  const title = apiTitle || titleContent || textContent || post.user.username;

  const apiDescription = post.description?.trim() ?? "";
  const description = apiDescription || textContent || undefined;

  const hostName =
    post.user.nickname?.trim() || post.user.username?.trim() || "Creator";

  return {
    id: post.id,
    title,
    description,
    host_name: hostName,
    host_username: post.user.username,
    host_image: post.user.avatar?.trim() || undefined,
    location_city: post.location_city?.trim() || undefined,
    location_state: post.location_state?.trim() || undefined,
    service_type: post.service_type?.trim() || undefined,
    price_cents: post.attachment_price ?? 0,
    currency: post.currency?.trim() || "USD",
    price_unit: post.price_unit?.trim() || "session",
    average_rating: post.average_rating ?? undefined,
    review_count: post.review_count ?? undefined,
    service_tags: (post.service_tags ?? []).map((t) => t.trim()).filter(Boolean),
    route_stops: (post.route_stops ?? []).map((s) => s.trim()).filter(Boolean),
    image_urls: imageUrlsFromContents(contents),
    duration_minutes: post.duration_minutes ?? undefined,
    max_guests: post.max_guests ?? undefined,
    listing_status: post.listing_status?.trim() || undefined,
    is_bookable: post.is_bookable ?? undefined,
  };
}

/** `GET /v1/post?id=` — JwtLoose; no auth for public listings. */
export async function fetchPublicListing(id: string): Promise<PublicListing | null> {
  if (!/^\d+$/.test(id)) return null;

  const url = `${apiBaseUrl}/v1/post?id=${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    next: { revalidate: 60 },
    headers: { Accept: "application/json" },
  });

  if (!res.ok) return null;

  let json: ApiEnvelope<PostDetail>;
  try {
    json = (await res.json()) as ApiEnvelope<PostDetail>;
  } catch {
    return null;
  }

  // 30003 not found, 20007 no permission, 10001 bad id
  if (json.code !== 0 || !json.data) return null;

  return mapPostToPublicListing(json.data);
}
