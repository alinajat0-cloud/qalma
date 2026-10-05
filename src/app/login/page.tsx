import { Brand } from "@/components/brand";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/config";
import { googleSignIn } from "@/app/auth/actions";
import Link from "next/link";
export const metadata = { title: "Welcome back" };
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="auth-page">
      <header>
        <Brand />
        <Link href="/" className="text-link">
          Back to Qalma
        </Link>
      </header>
      <main id="main" className="auth-card">
        <span className="eyebrow">A place for considered questions</span>
        <h1>
          Make room for
          <br />
          <em>understanding.</em>
        </h1>
        <p className="muted">
          Keep your research, learning, and conversations together.
        </p>
        {error && (
          <p role="alert" className="notice">
            {error === "expired"
              ? "That sign-in link could not be verified. Request a new link to continue."
              : "This sign-in method is currently unavailable."}
          </p>
        )}
        <AuthForm configured={isSupabaseConfigured()} />
        {isSupabaseConfigured() &&
          process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true" && (
            <form action={googleSignIn}>
              <button className="button secondary full">
                Continue with Google
              </button>
            </form>
          )}
        <p className="fine-print">
          Beta access is free. No payment details required.
        </p>
      </main>
      <footer className="auth-footer">Knowledge begins with a question.</footer>
    </div>
  );
}
