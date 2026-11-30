import { describe, expect, it } from "vitest";
import { getMessages, localizePath } from "./i18n";

describe("getMessages", () => {
  it("returns the English and Romanian copy", () => {
    expect(getMessages("en").switchLanguage).toBe("Română");
    expect(getMessages("ro").switchLanguage).toBe("English");
  });
});

describe("localizePath", () => {
  it("adds the Romanian prefix to root and nested paths", () => {
    expect(localizePath("/", "ro")).toBe("/ro/");
    expect(localizePath("guides/a-trip/", "ro")).toBe("/ro/guides/a-trip/");
  });

  it("removes an existing Romanian prefix for English", () => {
    expect(localizePath("/ro/", "en")).toBe("/");
    expect(localizePath("/ro", "en")).toBe("/");
    expect(localizePath("/ro/guides/a-trip/", "en")).toBe("/guides/a-trip/");
  });

  it("does not mistake similarly named paths for the Romanian prefix", () => {
    expect(localizePath("/romania/", "en")).toBe("/romania/");
    expect(localizePath("/roam/", "ro")).toBe("/ro/roam/");
    expect(localizePath("", "en")).toBe("/");
  });
});
