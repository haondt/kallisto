import { getLogger } from "./log.ts";

const logger = getLogger("Kallisto");

const PRISM_HTML_TOKEN = /<span[^>]*>|<\/span>|\n|[^<\n]+/g;

/** Splits Prism's HTML (spans and escaped text) into one string per line, closing and reopening spans at each break. */
export function splitLines(html: string): string[] {
    const lines: string[] = [];
    const open: string[] = [];
    let line = "";
    for (const [token] of html.matchAll(PRISM_HTML_TOKEN)) {
        if (token === "\n") {
            lines.push(line + "</span>".repeat(open.length));
            line = open.join("");
        } else {
            if (token.startsWith("</")) open.pop();
            else if (token.startsWith("<")) open.push(token);
            line += token;
        }
    }
    lines.push(line);
    return lines;
}

/** Splits a whitespace-separated list into its non-empty items. */
export function splitTokens(text: string): string[] {
    return text.split(/\s+/).filter(Boolean);
}

function matchCharacters(characters: string, whenEmpty: RegExp): (character: string) => boolean {
    const set = new Set(characters);
    return characters === "" ? (character) => whenEmpty.test(character) : (character) => set.has(character);
}

/** Removes the characters in `startCharacters` from the start and those in `endCharacters` from the end. An empty set means whitespace, `null` leaves that end alone. */
export function trimEnds(text: string, startCharacters: string | null, endCharacters: string | null): string {
    let start = 0;
    let end = text.length;
    if (startCharacters !== null) {
        const isTrimmed = matchCharacters(startCharacters, /\s/);
        while (start < end && isTrimmed(text[start]!)) start++;
    }
    if (endCharacters !== null) {
        const isTrimmed = matchCharacters(endCharacters, /\s/);
        while (end > start && isTrimmed(text[end - 1]!)) end--;
    }
    return text.slice(start, end);
}

/**
 * Removes the leading run of `characters` that every non-blank line has in common, counting only its length: `#!!#` and `!!##` share 4.
 * An empty set means spaces and tabs.
 */
export function trimMargin(text: string, characters: string): string {
    const isMargin = matchCharacters(characters, /[ \t]/);
    function countMargin(line: string) {
        let count = 0;
        while (count < line.length && isMargin(line[count]!)) count++;
        return count;
    }
    const lines = text.split("\n");
    const shared = Math.min(...lines.filter((line) => line.trim()).map(countMargin));
    if (!Number.isFinite(shared)) return text;
    return lines.map((line) => line.slice(Math.min(shared, countMargin(line)))).join("\n");
}

export function slugify(text: string) {
    return text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");
}

const compiledPatterns = new Map<string, RegExp | null>();

/** The regular expression a pattern means, or null if it isn't one, which is said once. */
export function compilePattern(pattern: string, { ignoreCase = false, matchWhole = false } = {}) {
    const key = `${ignoreCase}:${matchWhole}:${pattern}`;
    if (!compiledPatterns.has(key)) {
        try {
            const source = matchWhole ? `^(?:${pattern})$` : pattern;
            compiledPatterns.set(key, new RegExp(source, ignoreCase ? "iu" : "u"));
        } catch {
            logger.warnOnce(`"${pattern}" is not a valid pattern`);
            compiledPatterns.set(key, null);
        }
    }
    return compiledPatterns.get(key);
}
