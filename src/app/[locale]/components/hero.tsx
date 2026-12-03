import { getTranslations } from "next-intl/server";

const Hero = async () => {
  const t = await getTranslations("HomePage");
  return (
    <section className="container-prose pt-8 pb-4 md:pt-12 md:pb-6">
      <p className="mono text-sm text-muted-foreground">
        <span className="text-primary">●</span> {t("titleBadge")} ·{" "}
        {new Date().getFullYear()}
      </p>
      <h1 className="mt-3 font-heading text-4xl md:text-5xl font-semibold leading-tight tracking-tight text-balance">
        {t("title1")}
        <mark className="marker">{t("titleBold")}</mark> {t("title2")}
      </h1>
      <p className="mt-3 max-w-2xl text-base md:text-lg text-muted-foreground text-balance">
        {t("subTitle")}
      </p>
    </section>
  );
};

export default Hero;
