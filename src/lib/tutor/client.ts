import type { InferenceScores } from "./types";
let worker: Worker | undefined,
  sequence = 0;
export function inferUnderstanding(
  answer: string,
  claims: string[],
  progress?: (done: number, total: number, loading?: boolean) => void,
): Promise<InferenceScores[]> {
  worker ??= new Worker(
    new URL("../../workers/tutor.worker.ts", import.meta.url),
  );
  const active = worker,
    id = ++sequence;
  return new Promise((resolve, reject) => {
    const cleanup = () => {
      clearTimeout(timeout);
      active.removeEventListener("message", receive);
      active.removeEventListener("error", failed);
    };
    const failed = () => {
      cleanup();
      active.terminate();
      if (worker === active) worker = undefined;
      reject(
        new Error(
          "Semantic tutor could not finish loading. Please retry when your connection is ready.",
        ),
      );
    };
    const receive = (event: MessageEvent) => {
      if (event.data.id !== id) return;
      if (event.data.loading) {
        progress?.(event.data.percent, 100, true);
        return;
      }
      if (event.data.progress) {
        progress?.(event.data.progress, event.data.total);
        return;
      }
      cleanup();
      if (event.data.error) {
        active.terminate();
        if (worker === active) worker = undefined;
        reject(new Error(event.data.error));
      } else resolve(event.data.scores);
    };
    const timeout = setTimeout(failed, 120000);
    active.addEventListener("message", receive);
    active.addEventListener("error", failed);
    active.postMessage({
      id,
      answer: answer.slice(0, 1200),
      claims: claims.slice(0, 5),
    });
  });
}
