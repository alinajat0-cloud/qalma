export class ProviderError extends Error {
  constructor(
    public code: "configuration" | "unavailable" | "invalid_response" | "limit",
  ) {
    super(`AI provider ${code}`);
  }
}
export async function providerJson(
  url: string,
  keyHeaders: Record<string, string>,
  body: unknown,
  fetcher: typeof fetch,
  signal?: AbortSignal,
): Promise<unknown> {
  const timeout = AbortSignal.timeout(20000);
  try {
    const response = await fetcher(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...keyHeaders },
      body: JSON.stringify(body),
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      redirect: "error",
      cache: "no-store",
    });
    if (!response.ok || !response.body) throw new ProviderError("unavailable");
    const reader = response.body.getReader();
    const parts: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 1000000) {
        await reader.cancel();
        throw new ProviderError("limit");
      }
      parts.push(value);
    }
    const joined = new Uint8Array(size);
    let offset = 0;
    for (const p of parts) {
      joined.set(p, offset);
      offset += p.length;
    }
    return JSON.parse(new TextDecoder().decode(joined));
  } catch (error) {
    if (error instanceof ProviderError) throw error;
    throw new ProviderError("unavailable");
  }
}
