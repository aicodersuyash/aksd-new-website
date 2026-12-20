import { getCloudPhotoData } from "@/lib/gallery";

// Serves a gallery photo stored as base64 in Firestore as a normal image file.
export async function GET(_req: Request, ctx: RouteContext<"/media/gallery/[id]">) {
  const { id } = await ctx.params;
  const photo = await getCloudPhotoData(id);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo.base64, "base64"), {
    headers: {
      "content-type": photo.mime,
      "cache-control": "public, max-age=86400, stale-while-revalidate=604800",
      "x-content-type-options": "nosniff",
    },
  });
}
