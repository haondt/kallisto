export function cleanSvg(svg: string) {
    const out = svg
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\s+/g, " ")
        .replace(/> </g, "><")
        .trim();
    return /^<svg[\s>]/.test(out) ? out : null;
}
