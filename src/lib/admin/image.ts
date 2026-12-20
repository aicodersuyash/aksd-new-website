// Shrinks a photo in the browser before upload: longest side 1600px, JPEG,
// and small enough to fit in one Firestore document (limit 1 MB) with room to spare.
const MAX_BYTES = 700_000;

export async function photoToDataUrl(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("not-image");
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  for (const [side, q] of [[1600, 0.82], [1400, 0.75], [1200, 0.7], [1000, 0.65], [800, 0.6]] as const) {
    const scale = Math.min(1, side / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale);
    c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    const url = c.toDataURL("image/jpeg", q);
    if (url.length * 0.75 <= MAX_BYTES) return url;
  }
  throw new Error("too-large");
}
