export async function readProductRequest(
  request: Request,
  max = 12000,
  allowNative = false,
): Promise<unknown> {
  const origin = request.headers.get("origin");
  const target = new URL(request.url);
  // Next's local listener may use 0.0.0.0 internally; the browser addresses Host.
  const host = request.headers.get("host") ?? target.host;
  if (
    (!origin && !allowNative) ||
    (origin && origin !== `${target.protocol}//${host}`)
  )
    throw new Error("Invalid origin");
  if (!request.headers.get("content-type")?.startsWith("application/json"))
    throw new Error("JSON required");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  let size = 0,
    text = "";
  const decoder = new TextDecoder();
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > max) {
      await reader.cancel();
      throw new Error("Request too large");
    }
    text += decoder.decode(value, { stream: true });
  }
  return JSON.parse(text + decoder.decode());
}
export const privateHeaders = {
  "Cache-Control": "no-store",
  "X-Robots-Tag": "noindex",
};
