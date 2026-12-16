"use client";

import { Menu } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Link, usePathname } from "@/navigation";

import { isActiveLink, navLinks } from "./nav/links";
import NavSearch from "./nav/nav-search";

const SideMenu = () => {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button size="icon-sm" variant="outline" aria-label={t("openMenu")}>
            <Menu />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" aria-describedby={undefined}>
          <SheetHeader>
            <SheetTitle className="font-heading">{t("menu")}</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col gap-1 px-4">
            <NavSearch
              className="mb-4"
              inputClassName="h-10 w-full focus:w-full"
              onNavigate={() => setOpen(false)}
            />
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-md px-2 py-2 text-base transition-colors hover:bg-muted",
                  isActiveLink(pathname, link.href) &&
                    "font-medium text-primary",
                )}
              >
                {t(link.label)}
              </Link>
            ))}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default SideMenu;
