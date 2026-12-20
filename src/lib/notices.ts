import { unstable_cache } from "next/cache";
import { runQuery } from "./firestore";

// Reads the existing public `notices` collection through the Firestore REST API.
// No Firebase SDK is shipped to the browser for this, and the result is cached,
// so visitors never hit Firestore directly. The admin dashboard will call
// revalidateTag("notices") after an edit so changes appear immediately.

export type Notice = {
  id: string;
  title: string;
  desc?: string;
  tag: "important" | "exam" | "event" | "holiday" | "general";
  date?: string; // YYYY-MM-DD as stored by the current admin panel
  fileUrl?: string;
  fileName?: string;
  createdAt?: string;
};


export function formatDate(d?: string) {
  if (!d) return "";
  const t = new Date(d);
  return isNaN(+t) ? d : t.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
}

// Cached for 5 minutes, and refreshed at once when the dashboard saves a notice.
const cachedNotices = unstable_cache(queryNotices, ["notices-v1"], { revalidate: 300, tags: ["notices"] });

export async function getLatestNotices(limit = 3): Promise<Notice[]> {
  return cachedNotices(limit);
}

export async function getAllNotices(): Promise<Notice[]> {
  return cachedNotices(200);
}

export async function getNotice(id: string): Promise<Notice | undefined> {
  return (await getAllNotices()).find((n) => n.id === id);
}

async function queryNotices(limit: number): Promise<Notice[]> {
  try {
    const rows = (await runQuery("notices", { orderBy: "createdAt", limit })) ?? [];
    const str = (v: unknown) => (typeof v === "string" && v ? v : undefined);
    return rows.map((r) => {
      const tag = (str(r.tag) ?? "general") as Notice["tag"];
      return {
        id: r.id,
        title: str(r.title) ?? "Notice",
        desc: str(r.desc),
        tag: ["important", "exam", "event", "holiday", "general"].includes(tag) ? tag : "general",
        date: str(r.date),
        fileUrl: str(r.fileUrl),
        fileName: str(r.fileName),
        createdAt: str(r.createdAt),
      };
    });
  } catch {
    return [];
  }
}

export const tagLabel: Record<Notice["tag"], string> = {
  important: "Important",
  exam: "Exam",
  event: "Event",
  holiday: "Holiday",
  general: "General",
};
