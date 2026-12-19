// Main navigation, shared by the desktop nav and the mobile side menu.
// `label` is a key in the "Nav" messages namespace.

export const navLinks: { href: string; label: string }[] = [
  { href: "/blog", label: "blog" },
  { href: "/blog/showcase", label: "showcase" },
  ...(process.env.FEATURE_NEWS === "true"
    ? [{ href: "/news", label: "news" }]
    : []),
  ...(process.env.FEATURE_CONTACT === "true"
    ? [{ href: "/contact", label: "contact" }]
    : []),
  ...(process.env.FEATURE_SUGGEST === "true"
    ? [{ href: "/suggest", label: "suggest" }]
    : []),
];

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
