export function cleanSvg(svg: string) {
    const out = svg
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\s+/g, " ")
        .replace(/> </g, "><")
        .trim();
    return /^<svg[\s>]/.test(out) ? out : null;
}

export function escapeAttribute(value: string | number) {
    return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
