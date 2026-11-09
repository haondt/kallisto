import { getLanguageData, type MessageKey } from "./i18n/index.ts";

export const QUANTITY_TYPES = {
    number: "number",
    percent: "percent",
    bytes: "bytes",
    siBytes: "si-bytes",
    timespan: "timespan",
    mass: "mass",
    volume: "volume",
    metricVolume: "metric-volume",
} as const;
export type QuantityType = (typeof QUANTITY_TYPES)[keyof typeof QUANTITY_TYPES];

/** The types that allow a negative value. The rest are sizes. */
const SIGNED_TYPES: readonly QuantityType[] = ["number", "percent"];

/** A unit, by its factor to the type's base unit. `aliases` are other spellings that read as it. */
export interface Unit {
    symbol: string;
    factor: number;
    aliases?: string[];
}

/** A number in a unit, and the same in the type's base unit. A timespan without a unit is a breakdown, in seconds. */
export interface Quantity {
    number: number;
    unit: Unit | null;
    base: number;
}

export interface QuantityOptions {
    /** A unit the number is always in, so the text holds only the number. */
    resolvedUnit?: Unit | null;
    scientific?: boolean;
    decimals?: number;
    significant?: number;
}

const PERCENT: Unit = { symbol: "%", factor: 0.01 };

function bytes(kilo: number, iec: boolean): Unit[] {
    const prefixes = ["K", "M", "G", "T", "P"];
    return [
        { symbol: "B", factor: 1 },
        ...prefixes.flatMap((p, i): Unit[] => [
            { symbol: kilo === 1000 && p === "K" ? "kB" : `${p}B`, factor: kilo ** (i + 1), aliases: [p] },
            ...(iec ? [{ symbol: `${p}iB`, factor: 1024 ** (i + 1) }] : []),
        ]),
    ];
}

const METRIC_VOLUME: Unit[] = [
    { symbol: "mL", factor: 1 },
    { symbol: "L", factor: 1000 },
    { symbol: "tsp", factor: 5 },
    { symbol: "tbsp", factor: 15 },
    { symbol: "cup", factor: 250, aliases: ["cups"] },
];

const ENGLISH_UNITS: Record<QuantityType, Unit[]> = {
    number: [],
    percent: [PERCENT],
    bytes: bytes(1024, true),
    "si-bytes": bytes(1000, false),
    timespan: [
        { symbol: "ms", factor: 0.001 },
        { symbol: "s", factor: 1 },
        { symbol: "m", factor: 60 },
        { symbol: "h", factor: 3600 },
        { symbol: "d", factor: 86400 },
        { symbol: "w", factor: 604800 },
        { symbol: "y", factor: 31536000 },
    ],
    mass: [
        { symbol: "g", factor: 1 },
        { symbol: "kg", factor: 1000 },
        { symbol: "oz", factor: 28.349523125 },
        { symbol: "lb", factor: 453.59237, aliases: ["lbs"] },
    ],
    volume: [
        { symbol: "mL", factor: 1 },
        { symbol: "L", factor: 1000 },
        { symbol: "tsp", factor: 4.92892159375 },
        { symbol: "tbsp", factor: 14.78676478125 },
        { symbol: "fl oz", factor: 29.5735295625, aliases: ["floz"] },
        { symbol: "cup", factor: 236.5882365, aliases: ["cups"] },
        { symbol: "pt", factor: 473.176473 },
        { symbol: "qt", factor: 946.352946 },
        { symbol: "gal", factor: 3785.411784 },
    ],
    "metric-volume": METRIC_VOLUME,
};

// The units of a type with the names of the page's language: its symbol there, and the English ones as spellings that also read.
function getLocalizedUnits(type: QuantityType): Unit[] {
    const names = getLanguageData("units")[type];
    if (!names) return ENGLISH_UNITS[type];
    return ENGLISH_UNITS[type].map((unit) => {
        const [symbol, ...others] = names[unit.symbol] ?? [];
        return symbol === undefined
            ? unit
            : { ...unit, symbol, aliases: [unit.symbol, ...(unit.aliases ?? []), ...others] };
    });
}

// How a unit is written in the language, given its English symbol.
function getWrittenSymbol(type: QuantityType, english: string) {
    return getLanguageData("units")[type]?.[english]?.[0] ?? english;
}

/** The message that says what to enter, for each type. */
export const HINT_MESSAGE_KEYS = {
    number: "enterNumber",
    percent: "enterPercent",
    bytes: "enterBytes",
    "si-bytes": "enterBytes",
    timespan: "enterTimespan",
    mass: "enterMass",
    volume: "enterVolume",
    "metric-volume": "enterVolume",
} as const satisfies Record<QuantityType, MessageKey>;

function normalizeUnitName(text: string) {
    return text.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
}

function findUnit(pool: Unit[], name: string): Unit | undefined {
    const k = normalizeUnitName(name);
    return pool.find((u) => normalizeUnitName(u.symbol) === k || u.aliases?.some((a) => normalizeUnitName(a) === k));
}

// The unit a bare number is in, by its English symbol.
const DEFAULT_UNITS: Record<QuantityType, string | null> = {
    number: null,
    percent: "%",
    bytes: "B",
    "si-bytes": "B",
    timespan: "s",
    mass: "g",
    volume: "mL",
    "metric-volume": "mL",
};

/** The unit of a type by name, or null. No name is the type's default unit, and a number takes any name. */
export function parseUnit(type: QuantityType, name: string): Unit | null {
    const text = name.trim() || DEFAULT_UNITS[type];
    if (!text) return null;
    return type === "number" ? { symbol: text, factor: 1 } : (findUnit(getLocalizedUnits(type), text) ?? null);
}

const SIGN = "[+\\-\\u2212]";
const EXPONENT = `(?:e(?<e1>${SIGN}?\\d+)|\\s*[\\u00d7x*]\\s*10\\s*\\^\\s*(?<e2>${SIGN}?\\d+))`;

// A `.` is always a decimal point. A `,` is one in a language that writes it so, and a thousands separator in the rest.
function commaDecimal() {
    return getLanguageData("numberFormat").decimal === ",";
}
function groups() {
    return commaDecimal() ? "[_ \\u00a0\\u202f]" : "[,_ \\u00a0\\u202f]";
}
function decimals() {
    return commaDecimal() ? "[.,]" : "\\.";
}

function pattern(scientific: boolean) {
    const mantissa = `(?:(?:\\d{1,3}(?:${groups()}\\d{3})+|\\d+)(?:${decimals()}\\d*)?|${decimals()}\\d+)`;
    return new RegExp(
        `^\\s*(?<sign>${SIGN})?(?<mantissa>${mantissa})${scientific ? `${EXPONENT}?` : ""}\\s*(?<rest>.*?)\\s*$`,
        "i",
    );
}

// The number a mantissa as typed means.
function asNumber(text: string) {
    return text.replace(/[,_ \u00a0\u202f]/g, (c) => (c === "," && commaDecimal() ? "." : ""));
}

function convertToBaseUnit(number: number, unit: Unit | null) {
    return Number((number * (unit?.factor ?? 1)).toPrecision(15));
}

function parseSingle(
    text: string,
    type: QuantityType,
    resolvedUnit: Unit | null,
    scientific: boolean,
): Quantity | null {
    const g = text.match(pattern(scientific))?.groups;
    if (!g) return null;
    const exponent = (g.e1 ?? g.e2 ?? "0").replace("−", "-");
    let number = Number(`${asNumber(g.mantissa!)}e${exponent}`);
    if (g.sign === "-" || g.sign === "−") number = -number;
    if (number < 0 && !SIGNED_TYPES.includes(type)) return null;
    const units = getLocalizedUnits(type);
    const pool = units.length ? units : resolvedUnit ? [resolvedUnit] : [];
    const unit = g.rest ? (findUnit(pool, g.rest) ?? null) : (resolvedUnit ?? parseUnit(type, ""));
    if (g.rest && !unit) return null;
    return { number, unit, base: convertToBaseUnit(number, unit) };
}

function parseTimespan(text: string): number | null {
    const units = getLocalizedUnits("timespan");
    const spellings = units
        .flatMap((u) => [u.symbol, ...(u.aliases ?? [])])
        .sort((x, y) => y.length - x.length)
        .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const tokens = [...text.matchAll(new RegExp(`(\\d+(?:${decimals()}\\d+)?)\\s*(${spellings.join("|")})`, "gi"))];
    function strip(s: string) {
        return s.replace(/\s+/g, "");
    }
    if (!tokens.length || strip(tokens.map((t) => t[0]).join("")) !== strip(text)) return null;
    return tokens.reduce((sum, t) => sum + Number(asNumber(t[1]!)) * (findUnit(units, t[2]!)?.factor ?? 0), 0);
}

/** The quantity a text means in a type, or null if it doesn't. The number is as typed, in the unit typed. */
export function parseQuantity(text: string, type: QuantityType, options: QuantityOptions = {}): Quantity | null {
    if (!text.trim()) return null;
    const resolvedUnit = options.resolvedUnit ?? null;
    const single = parseSingle(text, type, resolvedUnit, !!options.scientific);
    const seconds = single || type !== "timespan" ? null : parseTimespan(text);
    const q = single ?? (seconds === null ? null : { number: seconds, unit: null, base: seconds });
    if (!q) return null;
    if (resolvedUnit && getLocalizedUnits(type).length) {
        if (q.unit?.symbol === resolvedUnit.symbol) return q;
        return { number: Number((q.base / resolvedUnit.factor).toPrecision(15)), unit: resolvedUnit, base: q.base };
    }
    return type === "timespan" ? { number: q.base, unit: null, base: q.base } : q;
}

/** `n` to `decimals` places, without the float surprises of `toFixed`. */
export function roundTo(n: number, decimals: number): number {
    const [mantissa, exponent = "0"] = `${n}`.split("e");
    const shifted = Math.round(Number(`${mantissa}e${Number(exponent) + decimals}`));
    const rounded = Number(`${shifted}e${-decimals}`);
    return Number.isNaN(rounded) ? n : rounded;
}

function clamp(n: number, low: number, high: number) {
    return Math.min(high, Math.max(low, Math.trunc(n)));
}

/** The quantity with its number rounded, as shown, and its base value following, in whole bytes for bytes. A timespan breakdown ignores `significant`. */
export function roundQuantity(
    q: Quantity,
    type: QuantityType,
    { decimals, significant }: QuantityOptions = {},
): Quantity {
    let n = q.number;
    if (significant !== undefined && (q.unit !== null || type !== "timespan")) {
        n = Number(n.toPrecision(clamp(significant, 1, 21)));
    }
    if (decimals !== undefined) n = roundTo(n, clamp(decimals, 0, 20));
    const base = convertToBaseUnit(n, q.unit);
    return { ...q, number: n, base: type === "bytes" || type === "si-bytes" ? Math.round(base) : base };
}

/** `parseQuantity`, then `roundQuantity`. */
export function readQuantity(text: string, type: QuantityType, options: QuantityOptions = {}): Quantity | null {
    const q = parseQuantity(text, type, options);
    return q && roundQuantity(q, type, options);
}

// `String(n)` without an exponent.
function formatWithoutExponent(n: number): string {
    const m = String(n).match(/^(-?)(\d+)(?:\.(\d+))?e([+-]\d+)$/);
    if (!m) return String(n);
    const [, sign, int, fraction = "", exponent] = m;
    const digits = int! + fraction;
    const point = int!.length + Number(exponent);
    if (point <= 0) return `${sign}0.${"0".repeat(-point)}${digits}`;
    if (point >= digits.length) return `${sign}${digits}${"0".repeat(point - digits.length)}`;
    return `${sign}${digits.slice(0, point)}.${digits.slice(point)}`;
}

function formatNumber(n: number, scientific: boolean): string {
    const size = Math.abs(n);
    const text =
        scientific && n !== 0 && (size >= 1e6 || size < 1e-3)
            ? n.toExponential().replace("e+", "e")
            : formatWithoutExponent(n);
    return text.replace(".", getLanguageData("numberFormat").decimal);
}

function breakDownTimespan(seconds: number): string {
    let rest = seconds;
    const parts: string[] = [];
    for (const [symbol, size] of [
        ["y", 31536000],
        ["d", 86400],
        ["h", 3600],
        ["m", 60],
    ] as const) {
        const count = Math.floor(rest / size);
        if (!count) continue;
        parts.push(`${count}${getWrittenSymbol("timespan", symbol)}`);
        rest -= count * size;
    }
    rest = roundTo(rest, 9);
    if (rest || !parts.length) {
        parts.push(
            `${formatWithoutExponent(rest).replace(".", getLanguageData("numberFormat").decimal)}${getWrittenSymbol("timespan", "s")}`,
        );
    }
    return parts.join(" ");
}

/** A quantity as text. With a resolved unit it is only the number; a timespan without one is the units it breaks into. */
export function formatQuantity(q: Quantity, type: QuantityType, options: QuantityOptions = {}): string {
    if (type === "timespan" && q.unit === null) return breakDownTimespan(q.base);
    const text = formatNumber(q.number, !!options.scientific);
    return q.unit && !options.resolvedUnit ? `${text} ${q.unit.symbol}` : text;
}
