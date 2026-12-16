"use client";

import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { Link, usePathname } from "@/navigation";

import { isActiveLink, navLinks } from "./links";

const SiteNav = () => {
  const pathname = usePathname();
  const t = useTranslations("Nav");

  return (
    <nav className="ml-6 hidden items-center gap-6 lg:flex">
      {navLinks.map((link) => {
        const active = isActiveLink(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "text-sm transition-colors hover:text-foreground",
              active ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {t(link.label)}
          </Link>
        );
      })}
    </nav>
  );
};

export default SiteNav;
