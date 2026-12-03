import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { site } from "@/config/site";
import { Link } from "@/navigation";

import ContactForm from "./form";

const socials = [
  { href: site.socials.github, label: "GitHub", icon: "/github.svg" },
  { href: site.socials.linkedin, label: "LinkedIn", icon: "/linkedln.svg" },
].filter((social) => social.href);

const Page = async () => {
  const t = await getTranslations("Contact");
  return (
    <div className="container-narrow py-20 md:py-28">
      <Link href="/" className="link-print text-sm text-muted-foreground">
        ← {t("backBtn")}
      </Link>
      <p className="mt-8 small-caps text-sm text-muted-foreground">
        {t("subtitle")}
      </p>
      <h1 className="mt-3 font-heading text-5xl font-semibold tracking-tight text-balance md:text-6xl">
        {t("title")} <mark className="marker">{t("titleColor")}</mark>.
      </h1>
      <p className="mt-6 text-lg text-muted-foreground">{t("description")}</p>

      <ContactForm />

      {socials.length > 0 && (
        <div className="mt-16 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 bg-background p-5 text-sm font-medium hover:bg-muted/40"
            >
              <Image
                src={social.icon}
                alt=""
                height={16}
                width={16}
                className="size-4 dark:invert"
              />
              {social.label}
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default Page;
