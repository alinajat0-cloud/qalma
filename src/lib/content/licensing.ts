import type { ContentSource } from "./types";
export function reusePolicy(
  source: Pick<ContentSource, "license_type" | "license_url" | "open_access">,
) {
  const confirmed = !!source.license_url;
  return {
    metadata: true,
    link: true,
    fullText:
      confirmed && ["CC0", "CC BY", "CC BY-SA"].includes(source.license_type),
    derivative:
      confirmed && ["CC0", "CC BY", "CC BY-SA"].includes(source.license_type),
    note: source.license_type.includes("ND")
      ? "No derivative permission; metadata and outbound link only."
      : "Free to read is not permission to copy. Default to metadata and links.",
  };
}
export function validateReuse(
  source: ContentSource,
  mode: "metadata" | "fullText" | "derivative",
) {
  if (!reusePolicy(source)[mode])
    throw new Error("Reuse permission not confirmed");
  if (source.hadith?.translation || source.hadith?.arabic)
    if (!reusePolicy(source).fullText)
      throw new Error("Hadith text requires recorded reuse rights");
  if (source.hadith?.grading && !source.hadith.grader)
    throw new Error("A hadith grading requires its grader");
}
