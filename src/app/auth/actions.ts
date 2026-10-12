"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  emailSchema,
  passwordSchema,
  profileSchema,
} from "@/lib/auth/validation";
import { siteUrl } from "@/lib/config";
import { requireUser } from "@/lib/auth/session";
export type AuthState = { error?: string; message?: string };
export async function authenticate(
  _state: AuthState,
  form: FormData,
): Promise<AuthState> {
  const client = await createClient();
  if (!client)
    return {
      error:
        "Sign-in is not configured in this preview. You can explore the foundation without an account.",
    };
  const email = emailSchema.safeParse(form.get("email"));
  const mode = form.get("mode");
  if (!email.success) return { error: "Enter a valid email address." };
  if (mode === "magic") {
    const { error } = await client.auth.signInWithOtp({
      email: email.data,
      options: { emailRedirectTo: `${siteUrl()}/auth/callback` },
    });
    return error
      ? {
          error:
            "We could not send your link. Please wait a moment and try again.",
        }
      : {
          message:
            "Check your email for your sign-in link. It may take a few minutes.",
        };
  }
  const password = passwordSchema.safeParse(form.get("password"));
  if (!password.success)
    return { error: "Use a password between 8 and 128 characters." };
  if (mode === "signup") {
    const name = profileSchema.shape.displayName.safeParse(form.get("name"));
    if (!name.success)
      return { error: "Enter a display name between 2 and 60 characters." };
    const { data, error } = await client.auth.signUp({
      email: email.data,
      password: password.data,
      options: {
        data: { display_name: name.data },
        emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding`,
      },
    });
    if (error)
      return {
        error:
          "We could not create your account. Please try again or sign in if you already have one.",
      };
    if (!data.session)
      return {
        message:
          "Check your email to confirm your account, then return to sign in.",
      };
  } else if (mode === "password") {
    const { error } = await client.auth.signInWithPassword({
      email: email.data,
      password: password.data,
    });
    if (error)
      return {
        error:
          "Sign-in failed. Check your details and that your email is confirmed.",
      };
  } else return { error: "Choose a valid sign-in method." };
  revalidatePath("/", "layout");
  redirect(mode === "signup" ? "/onboarding" : "/home");
}
export async function googleSignIn() {
  const client = await createClient();
  if (!client || process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED !== "true")
    redirect("/login?error=unavailable");
  const { data, error } = await client.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${siteUrl()}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=unavailable");
  redirect(data.url);
}
export async function signOut() {
  const client = await createClient();
  if (client) {
    const { error } = await client.auth.signOut();
    if (error) redirect("/profile?error=signout");
  }
  revalidatePath("/", "layout");
  redirect("/");
}
export async function updateProfile(
  _state: AuthState,
  form: FormData,
): Promise<AuthState> {
  const parsed = profileSchema.safeParse({
    displayName: form.get("displayName"),
    bio: form.get("bio"),
  });
  if (!parsed.success)
    return {
      error: "Use a name of 2–60 characters and a bio of up to 500 characters.",
    };
  const { user, client } = await requireUser();
  const { error } = await client
    .from("profiles")
    .update({ display_name: parsed.data.displayName, bio: parsed.data.bio })
    .eq("id", user.id)
    .select("id")
    .single();
  if (error)
    return { error: "Your changes could not be saved. Please try again." };
  revalidatePath("/", "layout");
  return { message: "Your profile has been updated." };
}
