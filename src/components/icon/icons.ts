import { BUILTIN } from "./builtin.ts";

const NAME = /^[a-z0-9_-]+$/;

let configuredBase: string | null = null;

/** Where to fetch icons that aren't built in, as `<base>/<name>.svg`. Overrides `<meta name="k-icon-base">`. */
export function configureIcons(options: { base: string }) {
    configuredBase = options.base;
}

// Strips the license comment and whitespace; null if it isn't an <svg>.
function clean(svg: string) {
    const out = svg
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/\s+/g, " ")
        .replace(/> </g, "><")
        .trim();
    return /^<svg[\s>]/.test(out) ? out : null;
}

const registry = new Map<string, string>();
for (const [name, svg] of Object.entries(BUILTIN)) {
    const cleaned = clean(svg);
    if (cleaned) registry.set(name, cleaned);
}

/** Adds icons from SVG markup, by name. Call before the icons render; ones already showing aren't updated. */
export function defineIcons(icons: Record<string, string>) {
    for (const [name, svg] of Object.entries(icons)) {
        const cleaned = NAME.test(name) ? clean(svg) : null;
        if (cleaned) registry.set(name, cleaned);
        else warnOnce(`defineIcons: ignored "${name}", which is not a valid name or <svg>`);
    }
}

const fetched = new Map<string, Promise<string | null>>();
const warned = new Set<string>();

function warnOnce(message: string) {
    if (warned.has(message)) return;
    warned.add(message);
    console.warn(`k-icon: ${message}`);
}

function iconBase() {
    const base = configuredBase ?? document.querySelector<HTMLMetaElement>('meta[name="k-icon-base"]')?.content;
    if (!base) return null;
    return new URL(base.endsWith("/") ? base : `${base}/`, document.baseURI).href;
}

async function load(url: string) {
    let svg: string | null = null;
    try {
        const response = await fetch(url);
        if (response.ok) svg = clean(await response.text());
    } catch {}
    if (!svg) warnOnce(`could not load ${url}`);
    return svg;
}

/** The SVG markup for `name`: a string if built in, a promise if it must be fetched, null if it can't be found. */
export function lookupIcon(name: string): string | Promise<string | null> | null {
    if (name === "") return null;
    if (!NAME.test(name)) {
        warnOnce(`invalid icon name "${name}"`);
        return null;
    }
    const builtIn = registry.get(name);
    if (builtIn) return builtIn;

    const base = iconBase();
    if (!base) {
        warnOnce(`"${name}" is not built in and no icon base is set (<meta name="k-icon-base" content="…">)`);
        return null;
    }
    const url = `${base}${name}.svg`;
    let pending = fetched.get(url);
    if (!pending) {
        pending = load(url);
        fetched.set(url, pending);
    }
    return pending;
}
