"use client";
import Link from "next/link";
import { isActiveRoute } from "@/lib/navigation/routes";
import { usePathname } from "next/navigation";
import {
  HeartHandshake,
  House,
  BookOpen,
  Library,
  UserRound,
} from "lucide-react";
const items = [
  { href: "/home", name: "Today", icon: House },
  { href: "/learn", name: "Learn", icon: BookOpen },
  { href: "/library", name: "Library", icon: Library },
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
    ? [{ href: "/my-qalma", name: "My Qalma", icon: UserRound }]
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
