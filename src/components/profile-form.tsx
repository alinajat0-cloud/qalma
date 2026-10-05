"use client";
import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { FormFeedback } from "@/components/ui/form-feedback";
import { updateProfile } from "@/app/auth/actions";
export function ProfileForm({
  name,
  bio,
  preview,
}: {
  name: string;
  bio: string;
  preview: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, {});
  return (
    <form action={action} className="form-stack">
      <label>
        Display name
        <input
          name="displayName"
          defaultValue={name}
          minLength={2}
          maxLength={60}
          disabled={preview}
          required
        />
      </label>
      <label>
        Bio
        <textarea
          name="bio"
          defaultValue={bio}
          rows={4}
          maxLength={500}
          disabled={preview}
        />
      </label>
      {preview && (
        <p className="muted">
          Sign in to create and edit your own profile once authentication is
          connected.
        </p>
      )}
      <FormFeedback {...state} />
      <Button type="submit" disabled={preview || pending}>
        {pending ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}
