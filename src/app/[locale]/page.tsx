import SectionMark from "@/components/section-mark";

import Hero from "./components/hero";
import RecentArticles from "./components/recent-articles";
import TechNews from "./components/tech-news";

export default function Home() {
  return (
    <>
      <Hero />
      <RecentArticles />
      <SectionMark />
      <TechNews />
    </>
  );
}
