import { resolveAuthConfiguration } from "./auth/configuration";
export function authConfiguration() {
  return resolveAuthConfiguration(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}
export function isSupabaseConfigured() {
  return authConfiguration().mode === "live";
}
export function siteUrl() {
  // Vercel supplies the deployment hostname; never derive this from request headers.
  const value =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  const url = new URL(value);
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    (url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    url.pathname !== "/"
  )
    throw new Error(
      "NEXT_PUBLIC_SITE_URL must be a secure canonical origin or localhost.",
    );
  return url.origin;
}
