import { expect, test } from "bun:test";
import {
    formatQuantity,
    parseQuantity,
    parseUnit,
    type QuantityOptions,
    type QuantityType,
    readQuantity,
} from "../../src/core/quantity.ts";

function resolved(type: QuantityType, unit: string): QuantityOptions {
    return { resolvedUnit: parseUnit(type, unit) };
}

function base(text: string, type: QuantityType, options?: QuantityOptions) {
    return parseQuantity(text, type, options)?.base;
}
function normal(text: string, type: QuantityType, options: QuantityOptions = {}) {
    const q = readQuantity(text, type, options);
    return q && formatQuantity(q, type, options);
}

test("plain numbers", () => {
    expect(base("42", "number")).toBe(42);
    expect(base("-1.5", "number")).toBe(-1.5);
    expect(base("−2", "number")).toBe(-2);
    expect(base(".5", "number")).toBe(0.5);
    expect(base("1,234.5", "number")).toBe(1234.5);
    expect(base("1 234 567", "number")).toBe(1234567);
    expect(base("1_000", "number")).toBe(1000);
});

test("a comma that isn't a thousands separator is not read as one", () => {
    expect(base("1,5", "number")).toBeUndefined();
    expect(base("12,34", "number")).toBeUndefined();
});

test("text that isn't a number is not one", () => {
    for (const text of ["", "  ", "abc", "1.2.3", "5 apples", "--1"]) expect(parseQuantity(text, "number")).toBeNull();
});

test("bytes read K, M and G as 1024, in any case and spacing", () => {
    expect(base("12G", "bytes")).toBe(12 * 1024 ** 3);
    expect(base("1GB", "bytes")).toBe(1024 ** 3);
    expect(base("5M", "bytes")).toBe(5 * 1024 ** 2);
    expect(base("30.3 kb", "bytes")).toBeCloseTo(30.3 * 1024);
    expect(base("2 TiB", "bytes")).toBe(2 * 1024 ** 4);
    expect(base("100", "bytes")).toBe(100);
    expect(base("100b", "bytes")).toBe(100);
});

test("si-bytes read K, M and G as 1000, and only its own units", () => {
    expect(base("12G", "si-bytes")).toBe(12e9);
    expect(base("30.3 kB", "si-bytes")).toBeCloseTo(30300);
    expect(base("1 KiB", "si-bytes")).toBeUndefined();
    expect(base("1 mb", "si-bytes")).toBe(1e6);
});

test("units belong to their type", () => {
    expect(base("5 kg", "bytes")).toBeUndefined();
    expect(base("5 G", "mass")).toBe(5);
    expect(base("5 G", "timespan")).toBeUndefined();
});

test("a timespan takes several units, in any order and spacing", () => {
    expect(base("1d2h3m4s", "timespan")).toBe(93784);
    expect(base("1d 2h 3m 4s", "timespan")).toBe(93784);
    expect(base("4s3m", "timespan")).toBe(184);
    expect(base("1y", "timespan")).toBe(31536000);
    expect(base("1w", "timespan")).toBe(604800);
    expect(base("500ms", "timespan")).toBe(0.5);
    expect(base("1.5h", "timespan")).toBe(5400);
    expect(base("90", "timespan")).toBe(90);
});

test("a timespan that has stray text is not one", () => {
    for (const text of ["1d2x", "d", "1d 2", "hello 1h"]) expect(parseQuantity(text, "timespan")).toBeNull();
});

test("no negatives for a type with units, but for a number and a percentage", () => {
    expect(parseQuantity("-1", "bytes")).toBeNull();
    expect(parseQuantity("-1h", "timespan")).toBeNull();
    expect(base("-5%", "percent")).toBeCloseTo(-0.05);
});

test("a percentage is a fraction, with or without the sign", () => {
    expect(base("50%", "percent")).toBe(0.5);
    expect(base("50", "percent")).toBe(0.5);
    expect(base("12.5 %", "percent")).toBe(0.125);
    expect(base("7", "percent")).toBe(0.07);
});

test("mass", () => {
    expect(base("500g", "mass")).toBe(500);
    expect(base("1.5 kg", "mass")).toBe(1500);
    expect(base("2 lbs", "mass")).toBeCloseTo(907.18474);
    expect(base("2 lb", "mass")).toBeCloseTo(907.18474);
    expect(base("8 oz", "mass")).toBeCloseTo(226.796185);
});

test("volume, and the cup in its two sizes", () => {
    expect(base("250 mL", "volume")).toBe(250);
    expect(base("250 ml", "volume")).toBe(250);
    expect(base("1.5 L", "volume")).toBe(1500);
    expect(base("2 cups", "volume")).toBeCloseTo(473.176473);
    expect(base("1 cup", "metric-volume")).toBe(250);
    expect(base("1 tbsp", "metric-volume")).toBe(15);
    expect(base("1 tbsp", "volume")).toBeCloseTo(14.78676478125);
    expect(base("8 fl oz", "volume")).toBeCloseTo(236.5882365);
    expect(base("8 floz", "volume")).toBeCloseTo(236.5882365);
    expect(base("1 gal", "metric-volume")).toBeUndefined();
});

test("scientific notation is read only when asked", () => {
    expect(base("1.5e3", "number")).toBeUndefined();
    expect(base("1.5e3", "number", { scientific: true })).toBe(1500);
    expect(base("1.5E3", "number", { scientific: true })).toBe(1500);
    expect(base("1.5×10^3", "number", { scientific: true })).toBe(1500);
    expect(base("1.5 x 10^-3", "number", { scientific: true })).toBeCloseTo(0.0015);
    expect(base("2e3 g", "mass", { scientific: true })).toBe(2000);
    expect(base("5e-1%", "percent", { scientific: true })).toBeCloseTo(0.005);
});

test("a resolved unit: a bare number is in it, and other units are converted", () => {
    expect(base("12", "bytes", resolved("bytes", "GB"))).toBe(12 * 1024 ** 3);
    expect(parseQuantity("512M", "bytes", resolved("bytes", "GB"))?.number).toBe(0.5);
    expect(base("1h30m", "timespan", resolved("timespan", "m"))).toBe(5400);
    expect(parseQuantity("1h30m", "timespan", resolved("timespan", "m"))?.number).toBe(90);
    expect(base("3", "mass", resolved("mass", "kg"))).toBe(3000);
});

test("a number takes any unit as a label, and reads it when typed", () => {
    expect(base("5", "number", resolved("number", "widgets"))).toBe(5);
    expect(base("5 widgets", "number", resolved("number", "widgets"))).toBe(5);
    expect(base("5 Widgets", "number", resolved("number", "widgets"))).toBe(5);
    expect(base("5 gizmos", "number", resolved("number", "widgets"))).toBeUndefined();
});

test("a unit the type doesn't have is no unit", () => {
    expect(parseUnit("bytes", "kg")).toBeNull();
    expect(parseUnit("mass", "LBS")?.symbol).toBe("lb");
});

test("no name is the type's default unit, and a number takes any name", () => {
    expect(parseUnit("bytes", "")?.symbol).toBe("B");
    expect(parseUnit("timespan", " ")?.symbol).toBe("s");
    expect(parseUnit("percent", "")?.symbol).toBe("%");
    expect(parseUnit("number", "")).toBeNull();
    expect(parseUnit("number", "widgets")).toEqual({ symbol: "widgets", factor: 1 });
});

test("decimals and significant digits round the number as shown, and the value follows", () => {
    expect(readQuantity("1.2345 GB", "bytes", { decimals: 1 })?.number).toBe(1.2);
    expect(readQuantity("1.2345 GB", "bytes", { decimals: 1 })?.base).toBe(1288490189);
    expect(readQuantity("123456", "number", { significant: 3 })?.number).toBe(123000);
    expect(readQuantity("0.012345", "number", { significant: 2 })?.number).toBe(0.012);
    expect(readQuantity("12.345%", "percent", { decimals: 1 })?.base).toBe(0.123);
});

test("bytes are whole, and the number shown is as typed", () => {
    const q = readQuantity("1.2 GB", "bytes");
    expect(q?.number).toBe(1.2);
    expect(q?.base).toBe(1288490189);
    expect(readQuantity("1.5 kB", "si-bytes")?.base).toBe(1500);
    expect(readQuantity("2.5 B", "bytes")?.base).toBe(3);
    expect(readQuantity("0.4 B", "bytes")?.base).toBe(0);
    expect(readQuantity("1.5 g", "mass")?.base).toBe(1.5);
});

test("normalizing: spacing, case, the unit's spelling and rounding", () => {
    expect(normal("30.3 kb", "bytes")).toBe("30.3 KB");
    expect(normal("12G", "bytes")).toBe("12 GB");
    expect(normal("1gib", "bytes")).toBe("1 GiB");
    expect(normal("30.3kb", "si-bytes")).toBe("30.3 kB");
    expect(normal("100", "bytes")).toBe("100 B");
    expect(normal("2   lbs", "mass")).toBe("2 lb");
    expect(normal("250ml", "volume")).toBe("250 mL");
    expect(normal("2 floz", "volume")).toBe("2 fl oz");
    expect(normal(" 1,234.50 ", "number")).toBe("1234.5");
    expect(normal("1.2345 GB", "bytes", { decimals: 2 })).toBe("1.23 GB");
});

test("a timespan normalizes to the units it breaks into", () => {
    expect(normal("1d2h3m4s", "timespan")).toBe("1d 2h 3m 4s");
    expect(normal("90m", "timespan")).toBe("1h 30m");
    expect(normal("3600", "timespan")).toBe("1h");
    expect(normal("0", "timespan")).toBe("0s");
    expect(normal("500ms", "timespan")).toBe("0.5s");
    expect(normal("1w", "timespan")).toBe("7d");
    expect(normal("400d", "timespan")).toBe("1y 35d");
});

test("with a resolved unit the text is only the number", () => {
    expect(normal("512M", "bytes", resolved("bytes", "GB"))).toBe("0.5");
    expect(normal("50", "percent")).toBe("50 %");
    expect(normal("5 widgets", "number", resolved("number", "widgets"))).toBe("5");
    expect(normal("90m", "timespan", resolved("timespan", "h"))).toBe("1.5");
});

test("scientific notation is written for large and small numbers", () => {
    const o = { scientific: true };
    expect(normal("1500000", "number", o)).toBe("1.5e6");
    expect(normal("0.0001234", "number", o)).toBe("1.234e-4");
    expect(normal("999999", "number", o)).toBe("999999");
    expect(normal("0.001", "number", o)).toBe("0.001");
    expect(normal("0", "number", o)).toBe("0");
    expect(normal("-2500000", "number", o)).toBe("-2.5e6");
    expect(normal("1234567", "number", { ...o, significant: 3 })).toBe("1.23e6");
    expect(normal("2.5e6 g", "mass", o)).toBe("2.5e6 g");
    expect(normal("1500000", "number")).toBe("1500000");
});

test("a very large or small number is written out in full when not scientific", () => {
    expect(normal("1e21", "number", { scientific: true, decimals: 0 })).toBe("1e21");
    expect(formatQuantity({ number: 1e21, unit: null, base: 1e21 }, "number")).toBe("1000000000000000000000");
    expect(formatQuantity({ number: 1e-7, unit: null, base: 1e-7 }, "number")).toBe("0.0000001");
});
