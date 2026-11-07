import { escapeAttribute } from "./svg.ts";

/** An icon as the `lucide` package exports it: a list of `[tag, attributes]` shapes. */
export type LucideIconNode = readonly (readonly [
    tag: string,
    attributes: Readonly<Record<string, string | number | undefined>>,
])[];

const SAFE_NAME_REGEX = /^[a-zA-Z][a-zA-Z0-9:-]*$/;

export function toLucideName(name: string) {
    return name
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join("");
}

// The icon with the attributes Lucide gives every icon, or null if a tag or attribute name isn't plain.
export function lucideSvg(node: LucideIconNode) {
    const shapes: string[] = [];
    for (const [tag, attributes] of node) {
        if (!SAFE_NAME_REGEX.test(tag)) return null;
        let markup = `<${tag}`;
        for (const [key, value] of Object.entries(attributes)) {
            if (value === undefined) continue;
            if (!SAFE_NAME_REGEX.test(key)) return null;
            markup += ` ${key}="${escapeAttribute(value)}"`;
        }
        shapes.push(`${markup}/>`);
    }
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
        `${shapes.join("")}</svg>`
    );
}
