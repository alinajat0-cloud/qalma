import { sourceSchema } from "./types";
import { authority } from "./classify";
export function canonicalUrl(value: string) {
  const u = new URL(value);
  u.hash = "";
  for (const key of [...u.searchParams.keys()])
    if (key.startsWith("utm_") || ["fbclid", "gclid"].includes(key))
      u.searchParams.delete(key);
  u.searchParams.sort();
  u.pathname = u.pathname.replace(/\/+$/, "") || "/";
  return u.toString();
}
export function normalize(input: unknown) {
  const s = sourceSchema.parse(input);
  return {
    ...s,
    title: s.title.trim(),
    author: s.author.trim(),
    url: canonicalUrl(s.url),
    doi:
      s.doi?.replace(/^https?:\/\/(?:dx\.)?doi.org\//i, "").toLowerCase() ??
      null,
    authority_level: authority(s.source_type),
  };
}
