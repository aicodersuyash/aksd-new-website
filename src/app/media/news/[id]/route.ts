import { getNewsPhotoData } from "@/lib/news";

// Serves a news photo (a newspaper clipping or a school photo) stored as base64 in Firestore.
export async function GET(_req: Request, ctx: RouteContext<"/media/news/[id]">) {
  const { id } = await ctx.params;
  const photo = await getNewsPhotoData(id);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(photo.base64, "base64"), {
    headers: {
      "content-type": photo.mime,
      "cache-control": "public, max-age=3600, stale-while-revalidate=86400",
      "x-content-type-options": "nosniff",
    },
  });
}
