export const dynamic = "force-dynamic";
import { Brand } from "@/components/brand";
import { Navigation } from "@/components/navigation";
import { requireViewer } from "@/lib/auth/session";
import { signOut } from "@/app/auth/actions";
import Link from "next/link";
import { ArrowUpRight, PanelLeft, LogOut } from "lucide-react";
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await requireViewer();
  const name = viewer.profile?.display_name || "Your reading room";
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">YOUR WORKSPACE</div>
        <Navigation />
        <div className="sidebar-bottom">
          <div className="beta-note">
            <span className="eyebrow">THE EARLY CHAPTER</span>
            <p>
              A space to question.
              <br />A place to understand.
            </p>
            <Link href="/about">
              About Qalma <ArrowUpRight size={15} />
            </Link>
          </div>
          <Navigation secondary />
          <div className="sidebar-user">
            <span className="avatar">
              {viewer.user ? name.slice(0, 1) : "Q"}
            </span>
            <div>
              <strong>{viewer.user ? name : "Welcome, reader"}</strong>
              <small>
                {viewer.mode === "preview"
                  ? "Foundation preview"
                  : "Beta member"}
              </small>
            </div>
            {viewer.user && (
              <form action={signOut}>
                <button aria-label="Sign out" className="icon-button">
                  <LogOut size={17} />
                </button>
              </form>
            )}
          </div>
        </div>
      </aside>
      <div className="workspace-body">
        <header className="workspace-header">
          <div className="mobile-brand">
            <Brand compact />
          </div>
          <span className="header-context">
            <PanelLeft size={17} />
            <span>A little curiosity, every day.</span>
          </span>
          <div>
            <span className="beta-pill">
              {viewer.mode === "preview" ? "READ-ONLY PREVIEW" : "EARLY ACCESS"}
            </span>
            <Link
              href={viewer.user ? "/profile" : "/login"}
              className="header-account"
            >
              {viewer.user ? "My account" : "Sign in"}{" "}
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </header>
        <main id="main" className="workspace-main">
          {children}
        </main>
        <footer className="workspace-footer">
          <span>Qalma · Knowledge, with context.</span>
          <div>
            <Link href="/profile">Profile</Link>
            <Link href="/settings">Settings</Link>
            <Link href="/about">Our approach</Link>
          </div>
        </footer>
      </div>
      <Navigation mobile />
    </div>
  );
}
