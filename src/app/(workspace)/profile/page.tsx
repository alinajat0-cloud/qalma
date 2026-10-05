import { signOut } from "@/app/auth/actions";
import { ProfileForm } from "@/components/profile-form";
import { PageHeading } from "@/components/ui/page-heading";
import { FormFeedback } from "@/components/ui/form-feedback";
import { Button } from "@/components/ui/button";
import { requireViewer } from "@/lib/auth/session";
export const metadata = { title: "Profile" };
export default async function Profile({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const viewer = await requireViewer();
  const { error } = await searchParams;
  return (
    <>
      <PageHeading
        eyebrow="YOUR PROFILE"
        title="A voice of your own."
        description="A little about the person behind the questions."
      />
      <div className="settings-panel">
        {error === "signout" && (
          <FormFeedback error="We couldn’t complete sign-out. Please try again." />
        )}
        <ProfileForm
          name={viewer.profile?.display_name || ""}
          bio={viewer.profile?.bio || ""}
          preview={viewer.mode === "preview"}
        />
        {viewer.user && (
          <form action={signOut} className="signout-form">
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        )}
      </div>
    </>
  );
}
