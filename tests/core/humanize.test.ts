import { expect, test } from "bun:test";
import { parseDuration } from "../../src/core/humanize.ts";

test("reads ms, s and bare numbers", () => {
    expect(parseDuration("200ms")).toBe(200);
    expect(parseDuration("0.2s")).toBe(200);
    expect(parseDuration(".5s")).toBe(500);
    expect(parseDuration("150")).toBe(150);
    expect(parseDuration(" 30ms ")).toBe(30);
});

test("anything else is null", () => {
    for (const value of ["", "fast", "10px", "-5ms", "1e3", null, undefined]) expect(parseDuration(value)).toBeNull();
});
