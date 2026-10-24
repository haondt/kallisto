// Parses a CSS-style duration ("200ms", "0.2s", or a bare number of ms) into milliseconds. Null if it isn't one.
export function parseDuration(value: string | null | undefined): number | null {
    const match = value?.trim().match(/^(\d*\.?\d+)(ms|s)?$/);
    if (!match) return null;
    return Number(match[1]) * (match[2] === "s" ? 1000 : 1);
}
