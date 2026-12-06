import { expect, test } from "bun:test";
import { trimEnds, trimMargin } from "../../src/core/string.ts";

test("trimEnds with an empty set trims whitespace, including newlines", () => {
    expect(trimEnds("\n  a b \n", "", "")).toBe("a b");
});

test("trimEnds trims only the characters given", () => {
    expect(trimEnds("-!- a -!-", "!-", "!-")).toBe(" a ");
    expect(trimEnds("--a--", "-", "-")).toBe("a");
    expect(trimEnds(" a ", "-", "-")).toBe(" a ");
});

test("trimEnds leaves an end alone when its set is null", () => {
    expect(trimEnds("  a  ", "", null)).toBe("a  ");
    expect(trimEnds("  a  ", null, "")).toBe("  a");
    expect(trimEnds("  a  ", null, null)).toBe("  a  ");
});

test("trimEnds treats regex characters literally", () => {
    expect(trimEnds("].a.]", "].", "].")).toBe("a");
});

test("trimEnds of only trimmed characters is empty", () => {
    expect(trimEnds("   ", "", "")).toBe("");
});

test("trimMargin removes the indentation every line shares", () => {
    expect(trimMargin("    a\n      b\n    c", "")).toBe("a\n  b\nc");
});

test("trimMargin ignores blank lines when measuring and trims what they have", () => {
    expect(trimMargin("    a\n\n  \n    b", "")).toBe("a\n\n\nb");
});

test("trimMargin counts mixed characters by length and removes the leftmost", () => {
    expect(trimMargin("#!!# a\n!!## b", "#!")).toBe(" a\n b");
    expect(trimMargin("#!!# a\n!# b", "#!")).toBe("!# a\n b");
});

test("trimMargin with no shared margin changes nothing", () => {
    expect(trimMargin("a\n  b", "")).toBe("a\n  b");
    expect(trimMargin("   ", "")).toBe("   ");
});
