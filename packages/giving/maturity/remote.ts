import { safeHttps } from "./common";
/** A live, no-store check is required before handing off a bundled project.
 * A server suspension therefore overrides an older app bundle. No identity is sent. */
export async function checkGiveHandoff(
  origin: string | undefined,
  projectId: string,
  expectedUrl: string,
  transport: typeof fetch = fetch,
): Promise<"available" | "offline" | "unavailable"> {
  const base = safeHttps(origin);
  if (!base || !origin || new URL(base).pathname !== "/") return "unavailable";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await transport(
      `${base}api/v2/give?project=${encodeURIComponent(projectId)}`,
      { signal: controller.signal, cache: "no-store", credentials: "omit" },
    );
    if (!res.ok) return "unavailable";
    const body = await res.json();
    return body?.version === 2 &&
      body.model?.id === projectId &&
      body.model?.donation?.url === expectedUrl &&
      safeHttps(expectedUrl)
      ? "available"
      : "unavailable";
  } catch {
    return "offline";
  } finally {
    clearTimeout(timer);
  }
}
