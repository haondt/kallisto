const DURATION_UNIT_MS = {
    ms: 1,
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
    w: 604_800_000,
    y: 31_536_000_000,
} as const;
const DURATION_PIECE = `(\\d*\\.?\\d+)\\s*(${Object.keys(DURATION_UNIT_MS).join("|")})`;
const DURATION_PIECES = new RegExp(`^(?:${DURATION_PIECE}\\s*)+$`);
const BARE_NUMBER = /^\d*\.?\d+$/;

/**
 * Parses an English duration into milliseconds: pieces of a number and a unit (`ms`, `s`, `m`, `h`, `d`, `w` or `y`, a year being 365 days) such as
 * "200ms", "0.2s" or "1h30m", or a bare number of ms. Null if it isn't one.
 */
export function parseDuration(value: string | null | undefined): number | null {
    const text = value?.trim();
    if (!text) return null;
    if (BARE_NUMBER.test(text)) return Number(text);
    if (!DURATION_PIECES.test(text)) return null;
    let milliseconds = 0;
    for (const [, number, unit] of text.matchAll(new RegExp(DURATION_PIECE, "g")))
        milliseconds += Number(number) * DURATION_UNIT_MS[unit as keyof typeof DURATION_UNIT_MS];
    return milliseconds;
}
