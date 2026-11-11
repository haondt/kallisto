import { findElementsByExtendedSelector } from "./dom.ts";
import { getLogger } from "./log.ts";

const logger = getLogger("core");

/** An element that sits next to another element, its anchor. */
export interface Anchored extends HTMLElement {
    anchor: Element | string | null;
}

function findBySelector(host: Anchored, selector: string) {
    let matches: Element[];
    try {
        matches = findElementsByExtendedSelector(host, selector);
    } catch {
        logger.warnOnce(`anchor "${selector}" is not a valid selector`, [host.localName]);
        return null;
    }
    if (matches.length === 1) return matches[0]!;
    logger.warnOnce(`anchor "${selector}" matches ${matches.length} elements, expected 1`, [host.localName]);
    return null;
}

/**
 * The element `host` sits next to. That is its `anchor` when that is an element, or a selector that
 * `findElementsByExtendedSelector` resolves to exactly one element. Without an `anchor`, it is the element in the
 * host's `anchor` slot.
 */
export function findAnchor(host: Anchored): Element | null {
    const { anchor } = host;
    if (anchor instanceof Element) return anchor;
    if (anchor) return findBySelector(host, anchor);
    return host.querySelector(':scope > [slot="anchor"]');
}
