import { describe, expect, it } from "vitest";

import { featureEnv, featurePageExtensions } from "./features";

describe("feature flags", () => {
  it("is off when the variable is missing, empty or not exactly true", () => {
    const env = { FEATURE_NEWS: "false", FEATURE_SUGGEST: "" };

    expect(featureEnv(env)).toEqual({
      FEATURE_NEWS: "false",
      FEATURE_SUGGEST: "false",
      FEATURE_CONTACT: "false",
    });
    expect(featurePageExtensions(env)).toEqual([]);
  });

  it("turns on only the features set to true", () => {
    const env = { FEATURE_NEWS: "true", FEATURE_CONTACT: "false" };

    expect(featureEnv(env).FEATURE_NEWS).toBe("true");
    expect(featurePageExtensions(env)).toEqual(["news.ts", "news.tsx"]);
  });
});
