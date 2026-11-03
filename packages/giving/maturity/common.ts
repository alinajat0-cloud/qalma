export function safeHttps(value: string | undefined, domains?: string[]) {
  try {
    const u = new URL(value ?? "");
    if (
      u.protocol !== "https:" ||
      value !== value?.trim() ||
      u.username ||
      u.password ||
      u.port ||
      u.search ||
      u.hash ||
      /[%\\]/.test(value ?? "") ||
      !u.hostname.includes(".") ||
      u.hostname === "localhost" ||
      /^\d/.test(u.hostname)
    )
      return null;
    if (domains && !domains.includes(u.hostname)) return null;
    return u.href;
  } catch {
    return null;
  }
}
export function fresh(date: string | undefined, now: Date, maxDays: number) {
  const t = Date.parse((date ?? "") + "T00:00:00Z");
  return (
    Number.isFinite(now.getTime()) &&
    Number.isFinite(t) &&
    t <= now.getTime() &&
    now.getTime() - t <= maxDays * 86400000
  );
}
