import { getTranslations } from "next-intl/server";

import NotFoundView from "@/components/not-found-view";

const NotFound = async () => {
  const t = await getTranslations("Errors");
  return (
    <NotFoundView
      title={t("notFoundTitle")}
      description={t("notFoundDesc")}
      backHref="/"
      backLabel={t("backHome")}
    />
  );
};

export default NotFound;
