import { createHash } from "node:crypto";
import type { Embedder } from "./embeddings";
/** Request text is never cached. Only one immutable public corpus index is retained. */
export class CachedCorpusEmbedder implements Embedder {
  private key = "";
  private vectors: Promise<number[][]> | undefined;
  constructor(private backend: Embedder) {}
  async embed(texts: string[]) {
    const [query, ...documents] = texts;
    const key = createHash("sha256")
      .update(JSON.stringify(documents))
      .digest("hex");
    if (this.key !== key || !this.vectors) {
      this.key = key;
      this.vectors = this.backend.embed(documents).catch((error) => {
        this.vectors = undefined;
        throw error;
      });
    }
    const [q, index] = await Promise.all([
      this.backend.embed([query]),
      this.vectors,
    ]);
    return [q[0], ...index];
  }
}
