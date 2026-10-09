import { z } from "zod";
export type AcademicWork = {
  id: string;
  title: string;
  authors: string[];
  year: number | null;
  publication: string;
  abstract: string | null;
  doi: string | null;
  openAlexId: string | null;
  citations: number | null;
  openAccess: boolean | null;
  licence: string | null;
  url: string;
  fullTextUrl: string | null;
  topics: string[];
  provider: "OpenAlex" | "Crossref" | "DOAJ";
};
export type LiteratureResult = {
  works: AcademicWork[];
  providers: { name: string; status: "available" | "unavailable" }[];
};
export function publicLink(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const u = new URL(value);
    return u.protocol === "https:" &&
      !u.username &&
      !u.password &&
      !u.port &&
      !/^(localhost|127\.|10\.|192\.168\.|\[)/.test(u.hostname)
      ? u.href
      : null;
  } catch {
    return null;
  }
}
const text = z.string().max(10000);
const crossref = z.object({
  DOI: text,
  title: z.array(text),
  author: z
    .array(
      z.object({
        given: text.optional(),
        family: text.optional(),
        name: text.optional(),
      }),
    )
    .optional(),
  "container-title": z.array(text).optional(),
  published: z
    .object({ "date-parts": z.array(z.array(z.number())) })
    .optional(),
  "is-referenced-by-count": z.number().optional(),
  license: z.array(z.object({ URL: text })).optional(),
  subject: z.array(text).optional(),
});
const location = z.object({
  landing_page_url: text.nullable().optional(),
  pdf_url: text.nullable().optional(),
  license: text.nullable().optional(),
  source: z.object({ display_name: text }).nullable().optional(),
});
const alex = z.object({
  id: text,
  display_name: text,
  doi: text.nullable(),
  publication_year: z.number().nullable(),
  authorships: z.array(z.object({ author: z.object({ display_name: text }) })),
  cited_by_count: z.number(),
  open_access: z.object({ is_oa: z.boolean() }),
  primary_location: location.nullable(),
  best_oa_location: location.nullable(),
  topics: z.array(z.object({ display_name: text })).optional(),
});
const doaj = z.object({
  id: text,
  bibjson: z.object({
    title: text,
    abstract: text.optional(),
    year: text.optional(),
    author: z.array(z.object({ name: text })).optional(),
    journal: z
      .object({
        title: text,
        license: z
          .array(z.object({ type: text.optional(), url: text.optional() }))
          .optional(),
      })
      .optional(),
    identifier: z.array(z.object({ type: text, id: text })).optional(),
    link: z.array(z.object({ type: text.optional(), url: text })).optional(),
    keywords: z.array(text).optional(),
  }),
});
export function fromCrossref(input: unknown): AcademicWork | null {
  const result = crossref.safeParse(input);
  if (
    !result.success ||
    !result.data.title[0] ||
    !/^10\.\d{4,9}\//.test(result.data.DOI)
  )
    return null;
  const w = result.data;
  return {
    id: w.DOI.toLowerCase(),
    title: w.title[0],
    authors:
      w.author?.map(
        (a) => a.name ?? [a.given, a.family].filter(Boolean).join(" "),
      ) ?? [],
    year: w.published?.["date-parts"][0]?.[0] ?? null,
    publication: w["container-title"]?.[0] ?? "Publication not supplied",
    abstract: null,
    doi: w.DOI,
    openAlexId: null,
    citations: w["is-referenced-by-count"] ?? null,
    openAccess: null,
    licence: publicLink(w.license?.[0]?.URL),
    url: `https://doi.org/${encodeURI(w.DOI)}`,
    fullTextUrl: null,
    topics: w.subject ?? [],
    provider: "Crossref",
  };
}
export function fromOpenAlex(input: unknown): AcademicWork | null {
  const result = alex.safeParse(input);
  if (!result.success) return null;
  const w = result.data;
  const url =
    publicLink(w.primary_location?.landing_page_url) ??
    publicLink(w.doi) ??
    publicLink(w.id);
  if (!url) return null;
  return {
    id: w.id,
    title: w.display_name,
    authors: w.authorships.map((a) => a.author.display_name),
    year: w.publication_year,
    publication:
      w.primary_location?.source?.display_name ?? "Publication not supplied",
    abstract: null,
    doi: w.doi?.replace(/^https:\/\/doi.org\//, "") ?? null,
    openAlexId: w.id,
    citations: w.cited_by_count,
    openAccess: w.open_access.is_oa,
    licence: w.best_oa_location?.license ?? null,
    url,
    fullTextUrl:
      w.open_access.is_oa && w.best_oa_location?.license
        ? publicLink(w.best_oa_location.pdf_url)
        : null,
    topics: w.topics?.map((t) => t.display_name) ?? [],
    provider: "OpenAlex",
  };
}
export function fromDOAJ(input: unknown): AcademicWork | null {
  const result = doaj.safeParse(input);
  if (!result.success) return null;
  const { id, bibjson: w } = result.data;
  const doi = w.identifier?.find((i) => i.type === "doi")?.id ?? null;
  const licence = w.journal?.license?.[0]?.type ?? null;
  return {
    id: `doaj-${id}`,
    title: w.title,
    authors: w.author?.map((a) => a.name) ?? [],
    year: w.year && /^\d{4}$/.test(w.year) ? Number(w.year) : null,
    publication: w.journal?.title ?? "Publication not supplied",
    abstract:
      licence && /^(CC BY|CC BY-SA|CC0)$/i.test(licence)
        ? (w.abstract?.replace(/<[^>]*>/g, "").slice(0, 5000) ?? null)
        : null,
    doi,
    openAlexId: null,
    citations: null,
    openAccess: true,
    licence,
    url: `https://doaj.org/article/${encodeURIComponent(id)}`,
    fullTextUrl: licence
      ? publicLink(w.link?.find((l) => l.type === "fulltext")?.url)
      : null,
    topics: w.keywords ?? [],
    provider: "DOAJ",
  };
}
async function json(url: string, fetcher: typeof fetch): Promise<unknown> {
  const response = await fetcher(url, {
    signal: AbortSignal.timeout(10000),
    redirect: "error",
    headers: { Accept: "application/json" },
    next: { revalidate: 3600 },
  });
  if (!response.ok || !response.body) throw new Error("Provider unavailable");
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 1500000) {
      await reader.cancel();
      throw new Error("Response too large");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  return JSON.parse(new TextDecoder().decode(bytes));
}
export async function discoverLiterature(
  query: string,
  fetcher: typeof fetch = fetch,
): Promise<LiteratureResult> {
  const q = encodeURIComponent(query.slice(0, 160));
  const providers = [
    {
      name: "OpenAlex",
      url: `https://api.openalex.org/works?search=${q}&per-page=8`,
      schema: z.object({ results: z.array(z.unknown()) }),
      normalize: fromOpenAlex,
    },
    {
      name: "Crossref",
      url: `https://api.crossref.org/works?query.bibliographic=${q}&rows=8`,
      schema: z.object({ message: z.object({ items: z.array(z.unknown()) }) }),
      normalize: fromCrossref,
    },
    {
      name: "DOAJ",
      url: `https://doaj.org/api/search/articles/${q}?pageSize=8`,
      schema: z.object({ results: z.array(z.unknown()) }),
      normalize: fromDOAJ,
    },
  ];
  const results = await Promise.allSettled(
    providers.map(async (p) => {
      const data = p.schema.parse(await json(p.url, fetcher));
      return ("results" in data ? data.results : data.message.items)
        .map(p.normalize)
        .filter((w): w is AcademicWork => !!w);
    }),
  );
  const seen = new Set<string>();
  const works: AcademicWork[] = [];
  results.forEach((r) => {
    if (r.status === "fulfilled")
      r.value.forEach((w) => {
        const id = (w.doi ?? w.title).toLowerCase();
        if (!seen.has(id)) {
          works.push(w);
          seen.add(id);
        }
      });
  });
  return {
    works,
    providers: results.map((r, i) => ({
      name: providers[i].name,
      status: r.status === "fulfilled" ? "available" : "unavailable",
    })),
  };
}
