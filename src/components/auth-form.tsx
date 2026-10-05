"use client";
import { useActionState, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { authenticate } from "@/app/auth/actions";
export function AuthForm({ configured }: { configured: boolean }) {
  const [mode, setMode] = useState("magic");
  const [pending, setPending] = useState(false);
  return (
    <>
      <div className="segmented" aria-label="Sign-in method">
        {[
          ["magic", "Email link"],
          ["password", "Password"],
          ["signup", "Create account"],
        ].map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={mode === value}
            disabled={pending}
            onClick={() => setMode(value)}
          >
            {label}
          </button>
        ))}
      </div>
      <AuthFields
        key={mode}
        mode={mode}
        configured={configured}
        onPending={setPending}
      />
      {!configured && (
        <div className="notice">
          <strong>You’re viewing the foundation preview.</strong>
          <p>
            Account creation and sign-in will be available when the
            authentication service is connected.
          </p>
          <Link href="/home" className="text-link">
            Explore the preview
          </Link>
        </div>
      )}
    </>
  );
}

function AuthFields({
  mode,
  configured,
  onPending,
}: {
  mode: string;
  configured: boolean;
  onPending: (pending: boolean) => void;
}) {
  const [state, action, pending] = useActionState(
    async (previous: Parameters<typeof authenticate>[0], data: FormData) => {
      onPending(true);
      try {
        return await authenticate(previous, data);
      } finally {
        onPending(false);
      }
    },
    {},
  );
  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="mode" value={mode} />
      {mode === "signup" && (
        <label>
          Display name
          <input
            name="name"
            autoComplete="nickname"
            minLength={2}
            maxLength={60}
            required
          />
        </label>
      )}
      <label>
        Email address
        <input
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          maxLength={254}
          required
        />
      </label>
      {mode !== "magic" && (
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete={
              mode === "signup" ? "new-password" : "current-password"
            }
            minLength={8}
            maxLength={128}
            required
          />
        </label>
      )}
      <FormFeedback {...state} />
      <Button type="submit" fullWidth disabled={!configured || pending}>
        {pending
          ? "Please wait…"
          : mode === "magic"
            ? "Send a sign-in link"
            : mode === "signup"
              ? "Create your account"
              : "Sign in"}
      </Button>
    </form>
  );
}
