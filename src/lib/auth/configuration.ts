export type AuthConfiguration =
  { mode: "preview" } | { mode: "live"; url: string; publishableKey: string };
export function resolveAuthConfiguration(
  url?: string,
  key?: string,
): AuthConfiguration {
  const cleanUrl = url?.trim();
  const cleanKey = key?.trim();
  if (!cleanUrl && !cleanKey) return { mode: "preview" };
  if (!cleanUrl || !cleanKey)
    throw new Error(
      "Supabase configuration is incomplete. Set both the project URL and publishable key.",
    );
  let parsed: URL;
  try {
    parsed = new URL(cleanUrl);
  } catch {
    throw new Error("The Supabase project URL is invalid.");
  }
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(parsed.hostname);
  if (
    (parsed.protocol !== "https:" && !(local && parsed.protocol === "http:")) ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    parsed.pathname !== "/"
  )
    throw new Error(
      "Use a secure Supabase project origin (or a local development origin).",
    );
  return { mode: "live", url: parsed.origin, publishableKey: cleanKey };
}
