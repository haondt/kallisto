import { getConfig } from "../../core/config/configuration.ts";
import { getLogger } from "../../core/log.ts";
import { K_ICON } from "./icon.tag.ts";

const logger = getLogger(K_ICON);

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

function findIconBase(name: string) {
    const separator = name.indexOf(":");
    const settings = getConfig().icon;
    if (separator === -1) {
        if (!settings?.base)
            logger.warnOnce(
                `"${name}" is not built in and no icon base is set (<meta name="kallisto-config" data-k-icon="base=…">)`,
            );
        return settings?.base;
    }
    const prefix = name.slice(0, separator);
    const namedBase = settings?.namedBases[prefix];
    if (!namedBase)
        logger.warnOnce(
            `"${name}" has no icon base named "${prefix}" (<meta name="kallisto-config" data-k-icon="namedbases:${prefix}=…">)`,
        );
    return namedBase;
}

export async function tryGetRemoteIcon(name: string): Promise<string | null> {
    const configured = findIconBase(name);
    if (!configured) return null;
    const base = new URL(configured.endsWith("/") ? configured : `${configured}/`, document.baseURI).href;
    const url = `${base}${name.slice(name.indexOf(":") + 1)}.svg`;
    let pending = fetched.get(url);
    if (!pending) {
        pending = tryFetchText(url);
        fetched.set(url, pending);
    }
    return pending;
}
