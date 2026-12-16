import { hasLocale } from "next-intl";
import { getRequestConfig } from "next-intl/server";

import { routing } from "@/navigation";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested)
    ? requested
    : routing.defaultLocale;

  return {
    locale,
    // Fixed zone so server and client format dates identically (no
    // hydration mismatches, no dependence on the server's local time).
    timeZone: "UTC",
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
