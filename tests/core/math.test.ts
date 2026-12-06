import { expect, test } from "bun:test";
import { boxesOverlap, clamp, clampSpan, getStepOf, isConsecutive, roundToDecimals } from "../../src/core/math.ts";

test("boxesOverlap is true for shared area and false for boxes that only touch", () => {
    const box = { left: 0, top: 0, right: 10, bottom: 10 };
    expect(boxesOverlap(box, { left: 5, top: 5, right: 15, bottom: 15 })).toBe(true);
    expect(boxesOverlap(box, { left: 10, top: 0, right: 20, bottom: 10 })).toBe(false);
    expect(boxesOverlap(box, { left: 0, top: 10, right: 10, bottom: 20 })).toBe(false);
});

test("clampSpan moves a span the least it takes to fit, and starts at min if it can't", () => {
    expect(clampSpan(5, 10, 0, 100)).toBe(5);
    expect(clampSpan(-5, 10, 0, 100)).toBe(0);
    expect(clampSpan(95, 10, 0, 100)).toBe(90);
    expect(clampSpan(0, 10, 0, 5)).toBe(0);
});

test("isConsecutive needs at least two values that each follow the last", () => {
    expect(isConsecutive([3, 4, 5])).toBe(true);
    expect(isConsecutive([3])).toBe(false);
    expect(isConsecutive([3, 5, 7])).toBe(false);
});

test("getStepOf is the even step from min, or 0, and can ignore the wrap", () => {
    expect(getStepOf([0, 15, 30, 45], 0, 59)).toBe(15);
    expect(getStepOf([0, 7, 14], 0, 59)).toBe(0);
    expect(getStepOf([0, 7, 14], 0, 59, false)).toBe(7);
    expect(getStepOf([5, 20], 0, 59)).toBe(0);
});

test("clamp keeps a value between min and max", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
});

test("roundToDecimals rounds to a number of decimals without float surprises", () => {
    expect(roundToDecimals(1.005, 2)).toBe(1.01);
    expect(roundToDecimals(1234.5, 0)).toBe(1235);
    expect(roundToDecimals(1e-7, 9)).toBe(1e-7);
});
