import { Lock, Mail, Rss } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { site } from "@/config/site";
import { Link } from "@/navigation";

import Logo from "./nav/logo";

import type { ReactNode } from "react";

const iconClass = "size-4 dark:invert";

const Footer = async () => {
  const t = await getTranslations("Footer");

  const socials: { href: string; label: string; icon: ReactNode }[] = [
    {
      href: site.socials.github,
      label: "GitHub",
      icon: (
        <Image
          src="/github.svg"
          alt=""
          width={16}
          height={16}
          className={iconClass}
        />
      ),
    },
    {
      href: site.socials.linkedin,
      label: "LinkedIn",
      icon: (
        <Image
          src="/linkedln.svg"
          alt=""
          width={16}
          height={16}
          className={iconClass}
        />
      ),
    },
    { href: "/rss.xml", label: t("rss"), icon: <Rss className="size-4" /> },
    {
      href: site.socials.email && `mailto:${site.socials.email}`,
      label: "Email",
      icon: <Mail className="size-4" />,
    },
  ].filter((social) => social.href);

  return (
    <footer className="mt-16">
      <div className="container-prose flex flex-col gap-6 pt-8 pb-10 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-muted-foreground">
            {t("tagline")} · © {new Date().getFullYear()}
          </p>
          <div className="mt-3 flex gap-4 text-sm text-muted-foreground">
            {process.env.FEATURE_SUGGEST === "true" && (
              <Link href="/suggest" className="link-print">
                {t("suggest")}
              </Link>
            )}
            {process.env.FEATURE_CONTACT === "true" && (
              <Link href="/contact" className="link-print">
                {t("contact")}
              </Link>
            )}
            {process.env.NODE_ENV === "development" && (
              <Link
                href="/admin"
                className="link-print inline-flex items-center gap-1"
              >
                <Lock className="h-3 w-3" /> {t("admin")}
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {socials.map((social) => {
            const external = social.href.startsWith("http");
            return (
              <a
                key={social.label}
                href={social.href}
                aria-label={social.label}
                title={social.label}
                {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
                className="grid h-10 w-10 place-items-center rounded-md border border-border text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
              >
                {social.icon}
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
