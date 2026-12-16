"use client";

import { Search } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useRef, useState } from "react";

import { type SearchResult, searchPosts } from "@/lib/post";
import { cn } from "@/lib/utils";
import { Link } from "@/navigation";

type Props = {
  className?: string;
  inputClassName?: string;
  /** Called after a result is picked, e.g. to close the mobile menu. */
  onNavigate?: () => void;
};

const MIN_QUERY = 2;
const DEBOUNCE_MS = 250;

const NavSearch = ({ className, inputClassName, onNavigate }: Props) => {
  const t = useTranslations("Nav");
  const locale = useLocale();
  const listId = useId();
  const ref = useRef<HTMLDivElement>(null);
  const latestRequest = useRef(0);

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const trimmed = query.trim();

  useEffect(() => {
    if (trimmed.length < MIN_QUERY) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const request = ++latestRequest.current;
    const timer = setTimeout(async () => {
      const found = await searchPosts(trimmed, locale).catch(() => []);
      // Ignore responses that arrive after a newer query was typed.
      if (request !== latestRequest.current) return;
      setResults(found);
      setLoading(false);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [trimmed, locale]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const reset = () => {
    setOpen(false);
    setQuery("");
    onNavigate?.();
  };

  const showPanel = open && trimmed.length >= MIN_QUERY;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type="search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        placeholder={t("search")}
        aria-label={t("searchLabel")}
        aria-expanded={showPanel}
        aria-controls={listId}
        role="combobox"
        aria-autocomplete="list"
        className={cn(
          "h-9 w-48 rounded-md border border-border bg-muted/40 pr-3 pl-9 text-sm outline-none transition-all focus:w-64 focus:border-ring focus:bg-background",
          inputClassName,
        )}
      />
      {showPanel && (
        <div
          id={listId}
          className="absolute top-full right-0 z-50 mt-2 w-80 max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-md border border-border bg-popover shadow-lg"
        >
          {results.length > 0 ? (
            <ul>
              {results.map((result) => (
                <li key={result.href}>
                  <Link
                    href={result.href}
                    onClick={reset}
                    className="block border-b border-border px-3 py-2 last:border-0 hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
                  >
                    <span className="block text-sm font-medium">
                      {result.title}
                    </span>
                    <span className="block font-mono text-xs text-muted-foreground">
                      {result.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-3 text-sm text-muted-foreground" role="status">
              {loading ? t("searching") : t("noResults", { query: trimmed })}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default NavSearch;
