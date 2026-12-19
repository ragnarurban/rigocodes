import createMDX from "@next/mdx";
import createNextIntlPlugin from "next-intl/plugin";

import { featureEnv, featurePageExtensions } from "./src/config/features";

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  env: featureEnv(process.env),
  pageExtensions: [
    "md",
    "mdx",
    "ts",
    "tsx",
    ...featurePageExtensions(process.env),
  ],
  async redirects() {
    return [
      {
        source: "/admin",
        destination: "/admin/posts",
        permanent: false,
      },
    ];
  },
};

const withMDX = createMDX({
  extension: /\.mdx?$/,
});

const withNextIntl = createNextIntlPlugin();
export default withNextIntl(withMDX(nextConfig));
