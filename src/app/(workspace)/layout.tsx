export const dynamic = "force-dynamic";
import { LearningEvents } from "@/components/learning-events";
import { Brand } from "@/components/brand";
import { Navigation } from "@/components/navigation";
import { requireViewer } from "@/lib/auth/session";
import { signOut } from "@/app/auth/actions";
import Link from "next/link";
import { LogOut } from "lucide-react";
export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const viewer = await requireViewer();
  const name = viewer.profile?.display_name || "Reader";
  return (
    <div className="workspace">
      <LearningEvents />
      <aside className="sidebar">
        <Brand />
        <div className="nav-spacer" />
        <Navigation />
        <div className="sidebar-bottom">
          <Navigation secondary />
          <div className="sidebar-user">
            <span className="avatar">
              {viewer.user ? name.slice(0, 1) : "Q"}
            </span>
            <div>
              <strong>{viewer.user ? name : "Your reading space"}</strong>
              <small>
                {viewer.mode === "preview"
                  ? "Private browser preview"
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
            <Brand />
          </div>
          <div>
            <Link href="/learn" className="mobile-learn text-link">
              Learn →
            </Link>
            <details className="mobile-menu">
              <summary>Menu</summary>
              <nav aria-label="More navigation">
                <Link href="/library">Library</Link>
                <Link href="/my-qalma">My Qalma</Link>
                <Link href="/glossary">Glossary</Link>
                <Link href="/community">Discussion</Link>
                <Link href="/give">Give</Link>
                <Link href="/settings">Settings</Link>
              </nav>
            </details>
            <span className="beta-pill">
              {viewer.mode === "preview" ? "LEARNING PREVIEW" : "EARLY ACCESS"}
            </span>
          </div>
        </header>
        <main id="main" className="workspace-main">
          {children}
        </main>
        <footer className="workspace-footer">
          <span>Qalma · Learning preview 07</span>
          <Link href="/about">Approach & community principles</Link>
        </footer>
      </div>
      <Navigation mobile />
    </div>
  );
}
