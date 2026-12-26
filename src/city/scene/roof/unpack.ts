/** Fetches a gzip-packed data file. Some servers unpack gzip on the way, some do not: look at the file itself. */
export async function fetchPacked(url: string): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = new Uint8Array(await res.arrayBuffer());
    if (data[0] !== 0x1f || data[1] !== 0x8b) return data;
    if (typeof DecompressionStream === "undefined") return null;
    return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
  } catch {
    return null;
  }
}
