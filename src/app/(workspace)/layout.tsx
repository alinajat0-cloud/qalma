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
  const name = viewer.profile?.display_name || "Ali";
  return (
    <div className="workspace">
      <aside className="sidebar">
        <Brand />
        <div className="sidebar-label">YOUR WORKSPACE</div>
        <Navigation />
        <div className="sidebar-bottom">
          <div className="beta-note">
            <span className="eyebrow">COMMUNITY PREVIEW</span>
            <p>Browse freely. Nothing is published.</p>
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
              <strong>{viewer.user ? name : "Ali · demo profile"}</strong>
              <small>
                {viewer.mode === "preview"
                  ? "Community preview"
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
          <span className="header-context">
            <PanelLeft size={17} />
            <span>Learn. Explore. Connect.</span>
          </span>
          <div>
            <details className="mobile-menu">
              <summary>Menu</summary>
              <nav aria-label="More navigation">
                <Link href="/library">Library</Link>
                <Link href="/profile">Profile</Link>
                <Link href="/give">Give</Link>
                <Link href="/settings">Settings</Link>
              </nav>
            </details>
            <span className="beta-pill">
              {viewer.mode === "preview" ? "READ-ONLY PREVIEW" : "EARLY ACCESS"}
            </span>
            <Link href="/profile" className="header-account">
              My profile <ArrowUpRight size={15} />
            </Link>
          </div>
        </header>
        <main id="main" className="workspace-main">
          {children}
        </main>
        <footer className="workspace-footer">
          <span>Qalma · Knowledge, with context.</span>
          <div>
            <Link href="/library">Library</Link>
            <Link href="/give">Give</Link>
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
