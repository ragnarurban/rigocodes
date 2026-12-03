// Main navigation, shared by the desktop nav and the mobile side menu.
// `label` is a key in the "Nav" messages namespace.

export const navLinks = [
  { href: "/blog", label: "blog" },
  { href: "/blog/showcase", label: "showcase" },
  { href: "/news", label: "news" },
  { href: "/contact", label: "contact" },
  { href: "/suggest", label: "suggest" },
] as const;

/**
 * Active when the path is the link or below it. `/blog` is not active on
 * `/blog/showcase`, which has its own entry.
 */
export function isActiveLink(pathname: string, href: string) {
  if (href === "/blog") {
    return (
      pathname === "/blog" ||
      (pathname.startsWith("/blog/") && !pathname.startsWith("/blog/showcase"))
    );
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}
