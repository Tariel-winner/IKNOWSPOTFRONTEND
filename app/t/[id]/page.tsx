import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TripLandingCard } from "@/components/TripLandingCard";
import { siteUrl } from "@/lib/config";
import { fetchPublicListing, listingShareImage } from "@/lib/listing";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ref?: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await fetchPublicListing(id);
  if (!listing) {
    return { title: "Trip not found — Fikret" };
  }

  const image = listingShareImage(listing);
  const description =
    listing.description?.slice(0, 160) ||
    `Book with ${listing.host_name} on Fikret.`;

  return {
    title: `${listing.title} — ${listing.host_name}`,
    description,
    openGraph: {
      title: listing.title,
      description,
      url: `${siteUrl}/t/${listing.id}`,
      siteName: "Fikret",
      type: "website",
      images: image ? [{ url: image, width: 1200, height: 630, alt: listing.title }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: listing.title,
      description,
      images: image ? [image] : [],
    },
  };
}

export default async function TripPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { ref } = await searchParams;
  const listing = await fetchPublicListing(id);

  if (!listing) notFound();

  return (
    <main className="page">
      <div className="shell">
        <div className="brand">
          <span className="brand-dot" />
          Fikret
        </div>
        <TripLandingCard listing={listing} refCode={ref} />
      </div>
    </main>
  );
}
