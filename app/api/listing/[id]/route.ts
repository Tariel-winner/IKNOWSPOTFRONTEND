import { fetchPublicListing } from "@/lib/listing";

/** BFF: `GET /api/listing/:id` → Paopao `GET /v1/post?id=` */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const listing = await fetchPublicListing(id);
  if (!listing) {
    return Response.json({ code: 30003, msg: "not found" }, { status: 404 });
  }
  return Response.json({ code: 0, data: listing });
}
