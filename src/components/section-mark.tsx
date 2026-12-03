import { cn } from "@/lib/utils";

type Props = {
  /**
   * Ornament to show. `§` is in every Latin font; fancier marks such as `❧`
   * may fall back to a system font if the heading font lacks the glyph.
   */
  glyph?: string;
  className?: string;
};

/**
 * Centred ornament between major sections, in place of a horizontal rule.
 * The ornament is decorative; a visually hidden <hr> keeps the thematic
 * break for screen readers.
 */
const SectionMark = ({ glyph = "§", className }: Props) => {
  return (
    <div
      className={cn(
        "my-12 flex items-center justify-center gap-4 font-serif text-xl text-primary/80 select-none md:my-16",
        className,
      )}
    >
      <hr className="sr-only" />
      <span aria-hidden className="h-px w-10 bg-primary/25" />
      <span aria-hidden>{glyph}</span>
      <span aria-hidden className="h-px w-10 bg-primary/25" />
    </div>
  );
};

export default SectionMark;
