import SectionMark from "@/components/section-mark";

import Hero from "./components/hero";
import RecentArticles from "./components/recent-articles";

export default async function Home() {
  // Imported on demand so the section is not bundled while news is off.
  const TechNews =
    process.env.FEATURE_NEWS === "true"
      ? (await import("./components/tech-news")).default
      : null;

  return (
    <>
      <Hero />
      <RecentArticles />
      {TechNews && (
        <>
          <SectionMark />
          <TechNews />
        </>
      )}
    </>
  );
}
