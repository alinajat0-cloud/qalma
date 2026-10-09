import { topics } from "../content/corpus";
import { conceptAliases, normalizeQuestion } from "../content/ontology";
let worker: Worker | undefined;
let sequence = 0;
export function semanticSearch(
  question: string,
): Promise<{ slug: string; score: number }[]> {
  worker ??= new Worker(
    new URL("../../workers/semantic.worker.ts", import.meta.url),
  );
  const active = worker;
  const id = ++sequence;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timeout);
      active.removeEventListener("message", receive);
      active.removeEventListener("error", failed);
    };
    const failed = () => {
      cleanup();
      reject(new Error("Model unavailable"));
    };
    const receive = (event: MessageEvent) => {
      if (event.data.id !== id) return;
      cleanup();
      if (event.data.error) reject(new Error(event.data.error));
      else resolve(event.data.hits);
    };
    const timeout = setTimeout(failed, 90000);
    active.addEventListener("message", receive);
    active.addEventListener("error", failed);
    active.postMessage({
      id,
      question: normalizeQuestion(question),
      documents: topics.map((t) => ({
        slug: t.slug,
        text: `${t.title}. ${t.description}. ${[...t.aliases, ...(conceptAliases[t.slug] ?? [])].join(". ")}`,
      })),
    });
  });
}
