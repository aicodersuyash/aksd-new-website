// Serves the site's videos with HTTP Range support (206 Partial Content).
// Cloudflare's static asset server always answers with the whole file, and Safari
// (iPhone, iPad, Mac) will not play a video unless partial requests work.
import { getCloudflareContext } from "@opennextjs/cloudflare";

const VIDEOS = new Set(["dr-khagendra-thakur-aksd-assembly-2019.mp4"]);

async function loadAsset(req: Request, path: string): Promise<Response> {
  const url = new URL(path, req.url);
  try {
    const { env } = getCloudflareContext();
    const assets = (env as { ASSETS?: { fetch: (r: Request | string) => Promise<Response> } }).ASSETS;
    if (assets) return assets.fetch(url.toString());
  } catch {
    // Not running on Cloudflare (next start): read it from the local server.
  }
  return fetch(url);
}

export async function GET(req: Request, ctx: RouteContext<"/video/[name]">) {
  const { name } = await ctx.params;
  if (!VIDEOS.has(name)) return new Response("Not found", { status: 404 });
  const res = await loadAsset(req, `/media/video/${name}`);
  if (!res.ok) return new Response("Not found", { status: 404 });
  const body = new Uint8Array(await res.arrayBuffer());
  const size = body.byteLength;
  const headers: Record<string, string> = { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Cache-Control": "public, max-age=86400" };

  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get("range") ?? "");
  if (!m || (m[1] === "" && m[2] === "")) return new Response(body, { status: 200, headers: { ...headers, "Content-Length": String(size) } });
  let start: number, end: number;
  if (m[1] === "") { start = Math.max(0, size - Number(m[2])); end = size - 1; } // "bytes=-500": the last 500 bytes
  else { start = Number(m[1]); end = m[2] === "" ? size - 1 : Math.min(Number(m[2]), size - 1); }
  if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
  return new Response(body.slice(start, end + 1), { status: 206, headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": String(end - start + 1) } });
}
