import { expect, test } from "bun:test";
import { parseDuration } from "../../src/core/humanize.ts";

test("reads ms, s, m, h, d, w, y and bare numbers", () => {
    expect(parseDuration("200ms")).toBe(200);
    expect(parseDuration("0.2s")).toBe(200);
    expect(parseDuration(".5s")).toBe(500);
    expect(parseDuration("150")).toBe(150);
    expect(parseDuration(" 30ms ")).toBe(30);
    expect(parseDuration("2m")).toBe(120_000);
    expect(parseDuration("1.5h")).toBe(5_400_000);
    expect(parseDuration("1d")).toBe(86_400_000);
    expect(parseDuration("1w")).toBe(604_800_000);
    expect(parseDuration("1y")).toBe(31_536_000_000);
});

test("adds up pieces", () => {
    expect(parseDuration("1h30s")).toBe(3_630_000);
    expect(parseDuration("1h30m")).toBe(5_400_000);
    expect(parseDuration("1m 30s 250ms")).toBe(90_250);
    expect(parseDuration("2d12h")).toBe(216_000_000);
});

test("anything else is null", () => {
    for (const value of ["", "fast", "10px", "-5ms", "1e3", "1h30", "30m1", "1sm", "1h-30m", "1 2s", null, undefined])
        expect(parseDuration(value)).toBeNull();
});
