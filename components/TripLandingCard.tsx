import Image from "next/image";
import { oneLinkUrl } from "@/lib/config";
import {
  cityLine,
  formatDuration,
  formatPrice,
  listingAcceptsBooking,
  type PublicListing,
} from "@/lib/listing";

type Props = {
  listing: PublicListing;
  refCode?: string;
};

function hashtag(tag: string) {
  const clean = tag.replace(/^#+/, "").trim();
  return clean ? `#${clean}` : "";
}

export function TripLandingCard({ listing, refCode }: Props) {
  const hero = listing.image_urls?.[0];
  const city = cityLine(listing);
  const price = formatPrice(listing);
  const duration = formatDuration(listing.duration_minutes);
  const guests =
    listing.max_guests && listing.max_guests > 0
      ? `up to ${listing.max_guests} guest${listing.max_guests === 1 ? "" : "s"}`
      : null;
  const meta = [duration, guests].filter(Boolean).join(" · ");
  const tags = (listing.service_tags ?? []).slice(0, 4);
  const stops = (listing.route_stops ?? []).slice(0, 4);
  const extraStops = Math.max(0, (listing.route_stops?.length ?? 0) - stops.length);
  const cta = oneLinkUrl(listing.id, refCode ?? listing.host_username);
  const canBook = listingAcceptsBooking(listing);

  return (
    <article className="card">
      {hero ? (
        <Image
          className="hero"
          src={hero}
          alt=""
          width={880}
          height={660}
          priority
          unoptimized
        />
      ) : (
        <div className="hero-placeholder">Trip photo</div>
      )}

      <div className="body">
        <div className="creator-row">
          {listing.host_image ? (
            <Image
              className="avatar"
              src={listing.host_image}
              alt=""
              width={72}
              height={72}
              unoptimized
            />
          ) : (
            <div className="avatar-fallback">
              {(listing.host_name?.[0] ?? "C").toUpperCase()}
            </div>
          )}
          <div>
            <div className="creator-name">{listing.host_name}</div>
            {listing.average_rating && listing.average_rating > 0 ? (
              <div className="meta-line">★ {listing.average_rating.toFixed(1)}</div>
            ) : null}
          </div>
        </div>

        {(listing.service_type || city) && (
          <div className="meta-line">
            {[listing.service_type, city].filter(Boolean).join(" · ")}
          </div>
        )}

        <h1 className="title">{listing.title}</h1>

        {listing.description ? (
          <p className="description">{listing.description}</p>
        ) : null}

        {tags.length > 0 && (
          <div className="tags">
            {tags.map((tag) => (
              <span key={tag} className="tag">
                {hashtag(tag)}
              </span>
            ))}
          </div>
        )}

        {stops.length > 0 && (
          <div className="route">
            {stops.join(" · ")}
            {extraStops > 0 ? ` +${extraStops}` : ""}
          </div>
        )}

        {(meta || price) && (
          <div className="price-row">
            {meta ? <span className="meta-line">{meta}</span> : <span />}
            {price ? <span className="price">{price}</span> : null}
          </div>
        )}

        {!canBook && (
          <p className="availability-note">
            This trip isn&apos;t open for booking right now. You can still view it in the app.
          </p>
        )}

        <a className="cta" href={cta}>
          {canBook ? "Open in Fikret to book" : "View in Fikret"}
        </a>
        <p className="footer-note">Booking happens in the app — free to browse here.</p>
      </div>
    </article>
  );
}
