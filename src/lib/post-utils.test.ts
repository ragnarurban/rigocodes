import { describe, expect, it } from "vitest";

import {
  localizePost,
  paginate,
  parsePage,
  rankRelated,
  seriesNav,
  slugify,
  splitList,
} from "./post-utils";

describe("localizePost", () => {
  const post = {
    title: "Hello",
    description: "English",
    content: "Body",
    esTitle: "Hola",
    esDesc: "",
    esBody: null,
  };

  it("uses Spanish fields for es and falls back to English when empty", () => {
    expect(localizePost(post, "es")).toEqual({
      title: "Hola",
      description: "English",
      content: "Body",
    });
  });

  it("ignores Spanish fields for en", () => {
    expect(localizePost(post, "en").title).toBe("Hello");
  });
});

describe("parsePage", () => {
  it.each([
    ["3", 3],
    [undefined, 1],
    ["0", 1],
    ["-2", 1],
    ["1.5", 1],
    ["abc", 1],
    [["4", "5"], 4],
  ])("parses %j as %i", (input, expected) => {
    expect(parsePage(input)).toBe(expected);
  });
});

describe("paginate", () => {
  it("clamps pages past the end", () => {
    expect(paginate(12, 9, 5)).toEqual({ page: 3, totalPages: 3, skip: 10 });
  });

  it("returns a single page when there are no items", () => {
    expect(paginate(0, 1, 5)).toEqual({ page: 1, totalPages: 1, skip: 0 });
  });
});

describe("splitList", () => {
  it("trims and drops empty entries", () => {
    expect(splitList(" React, ,Next.js ,")).toEqual(["React", "Next.js"]);
    expect(splitList("a\n\nb", "\n")).toEqual(["a", "b"]);
    expect(splitList(null)).toEqual([]);
  });
});

describe("rankRelated", () => {
  const day = (d: number) => new Date(2026, 0, d);
  const current = {
    id: 1,
    categoryId: 1,
    createdAt: day(1),
    tags: [{ id: 7 }],
  };

  it("ranks shared tags above same category and drops unrelated posts", () => {
    const sameCategory = {
      id: 2,
      categoryId: 1,
      createdAt: day(5),
      tags: [],
    };
    const sharedTag = {
      id: 3,
      categoryId: 2,
      createdAt: day(2),
      tags: [{ id: 7 }],
    };
    const unrelated = { id: 4, categoryId: 3, createdAt: day(9), tags: [] };

    const ranked = rankRelated(
      current,
      [current, sameCategory, sharedTag, unrelated],
      3,
    );
    expect(ranked.map((p) => p.id)).toEqual([3, 2]);
  });
});

describe("seriesNav", () => {
  const parts = [{ id: 10 }, { id: 11 }, { id: 12 }];

  it("finds previous and next parts", () => {
    expect(seriesNav(parts, 11)).toEqual({
      index: 1,
      prev: { id: 10 },
      next: { id: 12 },
    });
  });

  it("returns null when the post is not in the series", () => {
    expect(seriesNav(parts, 99)).toBeNull();
  });
});

describe("slugify", () => {
  it("strips accents and punctuation", () => {
    expect(slugify("¿Qué es Next.js?")).toBe("que-es-next-js");
  });
});
