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

/** Drops blank lines at both ends and the indentation shared by every line, as written inside indented markup. */
export function dedent(text: string): string {
    const lines = text.replace(/\r\n?/g, "\n").split("\n");
    while (lines.length && !lines[0]!.trim()) lines.shift();
    while (lines.length && !lines[lines.length - 1]!.trim()) lines.pop();
    const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^[ \t]*/)![0].length));
    return lines.map((l) => l.slice(Number.isFinite(indent) ? indent : 0)).join("\n");
}

export function slugify(text: string) {
    return text
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "");
}
