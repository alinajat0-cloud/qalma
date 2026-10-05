import { z } from "zod";
export const emailSchema = z.string().trim().email().max(254);
export const passwordSchema = z.string().min(8).max(128);
export const profileSchema = z.object({
  displayName: z.string().trim().min(2).max(60),
  bio: z.string().trim().max(500),
});
export function safeRedirect(path: string | null): string {
  if (
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    /[\\\r\n\t]/.test(path)
  )
    return "/home";
  try {
    const target = new URL(path, "https://qalamdan.invalid");
    if (target.origin !== "https://qalamdan.invalid") return "/home";
    return target.pathname + target.search + target.hash;
  } catch {
    return "/home";
  }
}
