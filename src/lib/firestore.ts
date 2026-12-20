// Minimal Firestore REST client for PUBLIC data (no Firebase SDK, works on the
// server and in the browser). It sends only the public web API key; every read
// and write is still checked by the Firestore security rules, exactly like the SDK.
// Admin-only data is never read through this file.

const PROJECT = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "aksd-school-web";
const API_KEY = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "";
// Local testing only: NEXT_PUBLIC_FIREBASE_EMULATOR=1 reads the Firestore emulator instead.
export const FIRESTORE_EMULATOR = process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "1";
const HOST = FIRESTORE_EMULATOR ? "http://127.0.0.1:8080" : "https://firestore.googleapis.com";
export const FIRESTORE_BASE = `${HOST}/v1/projects/${PROJECT}/databases/(default)/documents`;

export type FsValue = {
  stringValue?: string; integerValue?: string; doubleValue?: number; booleanValue?: boolean; nullValue?: null;
  timestampValue?: string; mapValue?: { fields?: Record<string, FsValue> }; arrayValue?: { values?: FsValue[] };
};
export type FsDoc = { name: string; fields?: Record<string, FsValue>; createTime?: string; updateTime?: string };
export type Plain = Record<string, unknown>;

export function decode(v: FsValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("mapValue" in v) return decodeFields(v.mapValue?.fields);
  if ("arrayValue" in v) return (v.arrayValue?.values ?? []).map(decode);
  return null;
}
export const decodeFields = (f: Record<string, FsValue> = {}): Plain => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, decode(v)]));

export function encode(v: unknown): FsValue {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === "string") return { stringValue: v };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(encode) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v as Plain).map(([k, x]) => [k, encode(x)])) } };
}

const idOf = (d: FsDoc) => d.name.split("/").pop()!;
const withKey = (url: string) => (API_KEY ? `${url}${url.includes("?") ? "&" : "?"}key=${API_KEY}` : url);

/** One document, or null if it doesn't exist or the rules don't allow reading it. */
export async function getDocument(path: string, init?: RequestInit): Promise<(Plain & { id: string }) | null> {
  const res = await fetch(withKey(`${FIRESTORE_BASE}/${path}`), init);
  if (res.status === 403 || res.status === 404) return null;
  if (!res.ok) throw new Error(`Firestore get ${path}: ${res.status}`);
  const d = (await res.json()) as FsDoc;
  return { id: d.name ? idOf(d) : path.split("/").pop()!, ...decodeFields(d.fields) };
}

/** A whole (small) collection. `fields` limits which fields are downloaded. Returns null when access is denied. */
export async function listDocuments(collection: string, opts: { fields?: string[]; pageSize?: number } = {}): Promise<(Plain & { id: string })[] | null> {
  const out: (Plain & { id: string })[] = [];
  let token = "";
  for (let page = 0; page < 20; page++) {
    const q = new URLSearchParams({ pageSize: String(opts.pageSize ?? 300) });
    opts.fields?.forEach((f) => q.append("mask.fieldPaths", f));
    if (token) q.set("pageToken", token);
    const res = await fetch(withKey(`${FIRESTORE_BASE}/${collection}?${q}`));
    if (res.status === 403) return null;
    if (!res.ok) throw new Error(`Firestore list ${collection}: ${res.status}`);
    const json = (await res.json()) as { documents?: FsDoc[]; nextPageToken?: string };
    for (const d of json.documents ?? []) out.push({ id: idOf(d), ...decodeFields(d.fields) });
    if (!json.nextPageToken) break;
    token = json.nextPageToken;
  }
  return out;
}

/** Ordered query over one collection. */
export async function runQuery(collectionId: string, opts: { orderBy?: string; direction?: "ASCENDING" | "DESCENDING"; limit?: number } = {}): Promise<(Plain & { id: string })[] | null> {
  const res = await fetch(withKey(`${FIRESTORE_BASE}:runQuery`), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        ...(opts.orderBy ? { orderBy: [{ field: { fieldPath: opts.orderBy }, direction: opts.direction ?? "DESCENDING" }] } : {}),
        ...(opts.limit ? { limit: opts.limit } : {}),
      },
    }),
  });
  if (res.status === 403) return null;
  if (!res.ok) throw new Error(`Firestore query ${collectionId}: ${res.status}`);
  const rows = (await res.json()) as { document?: FsDoc }[];
  return rows.filter((r) => r.document).map((r) => ({ id: idOf(r.document!), ...decodeFields(r.document!.fields) }));
}

/** Creates a document with an auto id (used for public enquiries; rules decide if it's allowed). */
export async function createDocument(collection: string, data: Plain): Promise<boolean> {
  const fields = Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)]));
  const res = await fetch(withKey(`${FIRESTORE_BASE}/${collection}`), { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ fields }) });
  return res.ok;
}
