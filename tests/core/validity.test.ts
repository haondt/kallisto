import { expect, test } from "bun:test";
import { matcher, type TextRules, textProblems } from "../../src/core/form/validity.ts";
import { t } from "../../src/core/i18n/index.ts";

function rules(more: Partial<TextRules> = {}): TextRules {
    return { required: false, ...more };
}
function check(value: string, more?: Partial<TextRules>) {
    return textProblems(value, rules(more)).map((p) => [
        p.flag,
        typeof p.message === "string" ? p.message : t(p.message),
    ]);
}

test("an empty value fails only required", () => {
    expect(check("")).toEqual([]);
    expect(check("", { type: "email", pattern: "x", minlength: 3 })).toEqual([]);
    expect(check("", { required: true })).toEqual([["valueMissing", "This field is required."]]);
});

test("email wants something, one @, and something after it, with no spaces", () => {
    function bad(v: string) {
        return check(v, { type: "email" }).length;
    }
    expect(bad("a@b.co")).toBe(0);
    expect(bad("first.last+tag@mail.example.com")).toBe(0);
    expect(bad("root@localhost")).toBe(0);
    for (const v of ["a", "a@", "@b.co", "a b@c.co", "a@@b.co", "a@b c"]) expect(bad(v)).toBe(1);
    expect(check("a", { type: "email" })).toEqual([["typeMismatch", "Enter a valid email address."]]);
});

test("url wants an absolute url", () => {
    function bad(v: string) {
        return check(v, { type: "url" }).length;
    }
    expect(bad("https://example.com/a?b#c")).toBe(0);
    expect(bad("mailto:a@b.co")).toBe(0);
    expect(bad("example.com")).toBe(1);
    expect(bad("/relative")).toBe(1);
    expect(check("x", { type: "url" })).toEqual([["typeMismatch", "Enter a valid URL."]]);
});

test("a pattern has to match the whole value", () => {
    expect(check("123", { pattern: "[0-9]+" })).toEqual([]);
    expect(check("123a", { pattern: "[0-9]+" })).toEqual([["patternMismatch", "Doesn't match the required format."]]);
    expect(check("a123", { pattern: "[0-9]+" }).length).toBe(1);
    expect(check("ab", { pattern: "a|b" }).length).toBe(1);
});

test("an invalid pattern is ignored", () => {
    const warn = console.warn;
    const warned: unknown[] = [];
    console.warn = (...args: unknown[]) => warned.push(args);
    try {
        expect(check("anything", { pattern: "[a-" })).toEqual([]);
        expect(check("anything", { pattern: "[a-" })).toEqual([]);
    } finally {
        console.warn = warn;
    }
    expect(warned.length).toBe(1);
});

test("length limits count the value's length", () => {
    expect(check("ab", { minlength: 3 })).toEqual([["tooShort", "Must be at least 3 characters."]]);
    expect(check("abc", { minlength: 3 })).toEqual([]);
    expect(check("abcd", { maxlength: 3 })).toEqual([["tooLong", "Must be at most 3 characters."]]);
    expect(check("abc", { maxlength: 3 })).toEqual([]);
});

test("every problem is reported, most important first", () => {
    expect(check("a", { type: "email", pattern: "[0-9]+", minlength: 3 }).map(([flag]) => flag)).toEqual([
        "typeMismatch",
        "patternMismatch",
        "tooShort",
    ]);
});

test("matcher matches the whole value, respecting case unless asked not to", () => {
    expect(matcher("a.c")?.test("abc")).toBe(true);
    expect(matcher("a.c")?.test("xabcx")).toBe(false);
    expect(matcher("a.c")?.test("ABC")).toBe(false);
    expect(matcher("a.c", true)?.test("ABC")).toBe(true);
});
