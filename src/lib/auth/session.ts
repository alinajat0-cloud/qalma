import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
export const getViewer = cache(async () => {
  const client = await createClient();
  if (!client) return { mode: "preview" as const, user: null, profile: null };
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return { mode: "live" as const, user: null, profile: null };
  const { data: profile } = await client
    .from("profiles")
    .select("display_name,bio,interests")
    .eq("id", user.id)
    .single();
  return { mode: "live" as const, user, profile };
});
export async function requireViewer() {
  const viewer = await getViewer();
  if (viewer.mode === "live" && !viewer.user) redirect("/login");
  return viewer;
}
export async function requireUser() {
  const client = await createClient();
  if (!client) throw new Error("Authentication is not configured.");
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) redirect("/login");
  return { user, client };
}
