// Site-wide settings shared by the layout, footer, metadata and RSS feed.
// Social links left empty are hidden.

export const site = {
  name: "RigoDev",
  author: "Rigo",
  /** Absolute origin used for RSS links and metadata. */
  url: (
    process.env.NEXT_PUBLIC_SITE_URL ??
    process.env.BETTER_AUTH_URL ??
    "http://localhost:3000"
  ).replace(/\/$/, ""),
  socials: {
    github: "https://github.com/ragnarurban",
    linkedin: "",
    email: "",
  },
} as const;
