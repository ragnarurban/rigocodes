import GithubSlugger from "github-slugger";

export type Heading = {
  level: number;
  text: string;
  id: string;
};

/** Plain text of a heading as rendered: links, emphasis and code markers removed. */
function headingText(markdown: string) {
  return markdown
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[`*_~]/g, "")
    .trim();
}

/**
 * Lists the markdown headings of a post with the same ids rehype-slug gives
 * them (both use github-slugger, including the "-1" suffix for duplicates).
 * Lines inside fenced code blocks are skipped.
 */
export function extractHeadings(markdown: string): Heading[] {
  const slugger = new GithubSlugger();
  const headings: Heading[] = [];
  let fence: string | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = line.match(/^(```|~~~)/);
    if (fenceMatch) {
      if (fence === null) fence = fenceMatch[1];
      else if (fence === fenceMatch[1]) fence = null;
      continue;
    }
    if (fence !== null) continue;

    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (!match) continue;

    const text = headingText(match[2]);
    headings.push({ level: match[1].length, text, id: slugger.slug(text) });
  }

  return headings;
}
