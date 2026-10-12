export function isActiveRoute(pathname: string, href: string) {
  return (
    (href === "/explore" &&
      ["/subjects/", "/glossary/"].some((prefix) =>
        pathname.startsWith(prefix),
      )) ||
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}
