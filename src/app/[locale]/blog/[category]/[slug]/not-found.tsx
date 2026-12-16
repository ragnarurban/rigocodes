import { getTranslations } from "next-intl/server";

import NotFoundView from "@/components/not-found-view";

const PostNotFound = async () => {
  const t = await getTranslations("Errors");
  return (
    <NotFoundView
      title={t("postNotFoundTitle")}
      description={t("postNotFoundDesc")}
      backHref="/blog"
      backLabel={t("backToPosts")}
    />
  );
};

export default PostNotFound;
