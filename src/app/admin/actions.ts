"use server";
import { revalidateTag } from "next/cache";
import { verifyStaff } from "@/lib/admin/verify";

const TAGS = ["notices", "gallery", "downloads", "news"] as const;
export type ContentTag = (typeof TAGS)[number];

/** Called by the dashboard after an edit so the public pages show it straight away. */
export async function refreshPublicPages(idToken: string, tags: ContentTag[]): Promise<{ ok: boolean }> {
  const staff = await verifyStaff(idToken);
  if (!staff) return { ok: false };
  for (const t of tags) if ((TAGS as readonly string[]).includes(t)) revalidateTag(t, { expire: 0 });
  return { ok: true };
}
