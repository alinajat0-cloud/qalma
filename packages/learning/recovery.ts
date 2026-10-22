/** Preserve unreadable local data before replacing it. Never send it off device. */
export async function preserveAndReset(
  storage: {
    getItem(key: string): Promise<string | null>;
    setItem(key: string, value: string): Promise<void>;
  },
  fresh: string,
  timestamp = Date.now(),
) {
  const raw = await storage.getItem("qalma.learning.v1");
  if (raw !== null)
    await storage.setItem(`qalma.learning.recovery.${timestamp}`, raw);
  await storage.setItem("qalma.learning.v1", fresh);
}
