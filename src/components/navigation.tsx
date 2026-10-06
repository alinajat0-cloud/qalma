"use client";
import Link from "next/link";
import { isActiveRoute } from "@/lib/navigation/routes";
import { usePathname } from "next/navigation";
import {
  HeartHandshake,
  House,
  Compass,
  BookOpen,
  MessageSquare,
  Library,
  Sparkles,
  Settings,
  UserRound,
} from "lucide-react";
const items = [
  { href: "/home", name: "Home", icon: House },
  { href: "/ask", name: "Ask", icon: Sparkles },
  { href: "/explore", name: "Explore", icon: Compass },
  { href: "/learn", name: "Learn", icon: BookOpen },
  { href: "/community", name: "Community", icon: MessageSquare },
  { href: "/give", name: "Give", icon: HeartHandshake },
];
export function Navigation({
  secondary = false,
  mobile = false,
}: {
  secondary?: boolean;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const links = secondary
    ? [
        { href: "/library", name: "Library", icon: Library },
        { href: "/profile", name: "Profile", icon: UserRound },
        { href: "/settings", name: "Settings", icon: Settings },
      ]
    : mobile
      ? [items[0], items[2], items[1], items[4], items[3]]
      : items;
  return (
    <nav
      aria-label={
        secondary ? "Account" : mobile ? "Mobile navigation" : "Main navigation"
      }
      className={mobile ? "mobile-nav" : "nav-links"}
    >
      {links.map(({ href, name, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          aria-current={
            pathname === href
              ? "page"
              : isActiveRoute(pathname, href)
                ? "location"
                : undefined
          }
          className={isActiveRoute(pathname, href) ? "active" : ""}
        >
          <Icon size={19} strokeWidth={1.6} aria-hidden="true" />
          <span>{name}</span>
          {!mobile && isActiveRoute(pathname, href) && (
            <span className="nav-active-mark" />
          )}
        </Link>
      ))}
    </nav>
  );
}
