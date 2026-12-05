import { getLogger } from "../../core/log.ts";
import { K_ICON } from "./tag.ts";

const logger = getLogger(K_ICON);

let configuredBase: string | null = null;

/** Where to fetch icons that aren't built in, as `<name>.svg`. Overrides `<meta name="k-icon-base">`. */
export function configureIconBase(base: string) {
    configuredBase = base;
}

const fetched = new Map<string, Promise<string | null>>();

async function tryFetchText(url: string) {
    let text: string | null = null;
    try {
        const response = await fetch(url);
        if (response.ok) text = await response.text();
    } catch {}
    if (!text) logger.warnOnce(`could not load ${url}`);
    return text;
}

export async function tryGetRemoteIcon(name: string): Promise<string | null> {
    const configured = configuredBase ?? document.querySelector<HTMLMetaElement>('meta[name="k-icon-base"]')?.content;
    if (!configured) {
        logger.warnOnce(`"${name}" is not built in and no icon base is set (<meta name="k-icon-base" content="…">)`);
        return null;
    }
    const base = new URL(configured.endsWith("/") ? configured : `${configured}/`, document.baseURI).href;
    const url = `${base}${name}.svg`;
    let pending = fetched.get(url);
    if (!pending) {
        pending = tryFetchText(url);
        fetched.set(url, pending);
    }
    return pending;
}
