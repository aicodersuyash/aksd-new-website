import { unstable_cache } from "next/cache";
import { getDocument, listDocuments } from "./firestore";

// News about the school, added from the dashboard (Firestore `news` collection).
// Two kinds:
//   press:  a story printed in a newspaper. The photo is the clipping; `source` is the paper.
//   school: a story the school writes itself, with a full text (`body`).
// Photos are stored inside the document as a resized base64 data URL (like the gallery)
// and served from /media/news/<id>, so the pages stay small.

export type NewsKind = "press" | "school";
export type NewsItem = {
  id: string;
  kind: NewsKind;
  title: string;
  date?: string; // YYYY-MM-DD, the day it was printed or happened
  source?: string; // newspaper name, for press items
  summary?: string;
  body?: string;
  link?: string; // optional https link to the online version
  image?: string; // /media/news/<id> when a photo was uploaded
};

export const kindLabel: Record<NewsKind, string> = { press: "In the newspapers", school: "School news" };

export function formatNewsDate(d?: string) {
  if (!d) return "";
  const t = new Date(d);
  return isNaN(+t) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

// Cached for 5 minutes, and refreshed at once when the dashboard saves a story.
export const getAllNews = unstable_cache(readNews, ["news-v1"], { revalidate: 300, tags: ["news"] });

export async function getNewsItem(id: string): Promise<NewsItem | undefined> {
  return (await getAllNews()).find((n) => n.id === id);
}

async function readNews(): Promise<NewsItem[]> {
  try {
    // The photo field is left out here: it is large and served separately.
    const docs = (await listDocuments("news", { fields: ["kind", "title", "date", "source", "summary", "body", "link", "hidden", "hasImage", "imageV", "createdAt"] })) ?? [];
    const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);
    return docs
      .filter((d) => d.hidden !== true && str(d.title))
      .map((d) => {
        const link = str(d.link);
        return {
          id: d.id,
          kind: d.kind === "press" ? "press" : "school",
          title: str(d.title)!,
          date: str(d.date),
          source: str(d.source),
          summary: str(d.summary),
          body: str(d.body),
          link: link && link.startsWith("https://") ? link : undefined,
          image: d.hasImage === true ? `/media/news/${d.id}${typeof d.imageV === "number" ? `?v=${d.imageV}` : ""}` : undefined,
          _sort: `${str(d.date) ?? ""}|${str(d.createdAt) ?? ""}`,
        };
      })
      .sort((a, b) => b._sort.localeCompare(a._sort))
      .map(({ _sort, ...n }) => (void _sort, n as NewsItem));
  } catch {
    return [];
  }
}

/** The stored photo for /media/news/<id>, or null. Cached until the story changes. */
export async function getNewsPhotoData(id: string): Promise<{ mime: string; base64: string } | null> {
  return unstable_cache(() => readPhoto(id), ["news-photo-v1", id], { revalidate: false, tags: ["news"] })();
}

async function readPhoto(id: string): Promise<{ mime: string; base64: string } | null> {
  if (!/^[A-Za-z0-9_-]{1,64}$/.test(id)) return null;
  const doc = await getDocument(`news/${id}`);
  if (!doc || doc.hidden === true) return null;
  const m = typeof doc.src === "string" ? /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=\s]+)$/.exec(doc.src) : null;
  return m ? { mime: m[1], base64: m[2] } : null;
}
