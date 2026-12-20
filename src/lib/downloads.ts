import { unstable_cache } from "next/cache";
import { listDocuments } from "./firestore";

// Firestore `downloads` collection (new; needs the read rule in phase5/firestore.rules).
// Each document: { title, category, fileUrl (https), fileName?, sizeKb?, publishedAt?, hidden? }.
// Until the rule is deployed Firestore answers "permission denied" and the page shows its empty state.

export type Download = { id: string; title: string; category: string; fileUrl: string; fileName?: string; sizeKb?: number; publishedAt?: string };

// Cached for an hour, and refreshed at once when the dashboard changes a download.
export const getDownloads = unstable_cache(readDownloads, ["downloads-v1"], { revalidate: 3600, tags: ["downloads"] });

async function readDownloads(): Promise<Download[]> {
  try {
    const docs = (await listDocuments("downloads")) ?? [];
    return docs
      .filter((d) => d.hidden !== true && typeof d.title === "string" && typeof d.fileUrl === "string" && d.fileUrl.startsWith("https://"))
      .map((d) => ({
        id: d.id,
        title: d.title as string,
        category: typeof d.category === "string" && d.category ? d.category : "Other",
        fileUrl: d.fileUrl as string,
        fileName: typeof d.fileName === "string" ? d.fileName : undefined,
        sizeKb: typeof d.sizeKb === "number" ? d.sizeKb : undefined,
        publishedAt: typeof d.publishedAt === "string" ? d.publishedAt : undefined,
      }))
      .sort((a, b) => String(b.publishedAt ?? "").localeCompare(String(a.publishedAt ?? "")));
  } catch {
    return [];
  }
}
