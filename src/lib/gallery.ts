import { unstable_cache } from "next/cache";
import { getDocument, listDocuments } from "./firestore";

// Photos the school office uploads to the existing Firestore `gallery` collection.
// Today's admin panel stores each photo inside the document as a base64 data URL (`src`);
// the Phase 6 dashboard can also store a Storage download link (`url`). Both work.
// Base64 photos are served from /media/gallery/<id> so pages stay small and the
// browser can cache each photo, instead of embedding megabytes into the HTML.

export type CloudPhoto = { id: string; src: string; alt: string; album: string; uploadedAt?: string };

// The photos uploaded before the new site were cleaned up (watermarks cropped) and are
// already part of the curated albums in src/app/gallery/photos.ts, so they're skipped here.
const IMPORTED_BEFORE = process.env.GALLERY_IMPORTED_BEFORE || "2026-04-01T00:00:00Z";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Phone file names like IMG_20240815_085855 carry the date the photo was taken. */
function altFromName(name: string) {
  const m = /(20\d{2})(\d{2})(\d{2})/.exec(name);
  if (!m) return "School photo";
  const month = MONTHS[Number(m[2]) - 1];
  return month ? `School photo, ${Number(m[3])} ${month} ${m[1]}` : "School photo";
}

// Cached for an hour, and refreshed at once when the dashboard changes a photo.
export const getCloudPhotos = unstable_cache(readCloudPhotos, ["gallery-v1"], { revalidate: 3600, tags: ["gallery"] });

async function readCloudPhotos(): Promise<CloudPhoto[]> {
  try {
    const docs = (await listDocuments("gallery", { fields: ["name", "uploadedAt", "album", "alt", "url", "hidden"] })) ?? [];
    return docs
      .filter((d) => d.hidden !== true && String(d.uploadedAt ?? "") >= IMPORTED_BEFORE)
      .sort((a, b) => String(b.uploadedAt ?? "").localeCompare(String(a.uploadedAt ?? "")))
      .map((d) => ({
        id: d.id,
        src: typeof d.url === "string" && d.url.startsWith("https://") ? d.url : `/media/gallery/${d.id}`,
        alt: typeof d.alt === "string" && d.alt ? d.alt : altFromName(String(d.name ?? "")),
        album: typeof d.album === "string" && d.album ? d.album : "Latest",
        uploadedAt: d.uploadedAt as string | undefined,
      }));
  } catch {
    return [];
  }
}

/** The stored photo for /media/gallery/<id>, or null. Cached until the photo changes. */
export async function getCloudPhotoData(id: string): Promise<{ mime: string; base64: string } | null> {
  return unstable_cache(() => readPhotoData(id), ["gallery-photo-v1", id], { revalidate: false, tags: ["gallery", `gallery-${id}`] })();
}

async function readPhotoData(id: string): Promise<{ mime: string; base64: string } | null> {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return null;
  const doc = await getDocument(`gallery/${id}`);
  const m = typeof doc?.src === "string" ? /^data:(image\/(?:jpeg|png|webp|gif));base64,([A-Za-z0-9+/=\s]+)$/.exec(doc.src) : null;
  return m ? { mime: m[1], base64: m[2] } : null;
}
