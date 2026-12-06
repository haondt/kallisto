import { KallistoError } from "../base/errors.ts";
import { getLogger } from "../log.ts";
import { findElementsByExtendedSelector } from "./extended-selector.ts";

const logger = getLogger("core");

/** An element, an extended selector that finds it from some origin, or a list of either. */
export type ElementReference = Element | string | readonly (Element | string)[];

/**
 * Every element `reference` names, with no repeats. A selector that isn't valid warns once and adds nothing. A plain CSS
 * selector searches the whole tree `origin` is in, or only inside `origin` when `fromRoot` is false.
 */
export function resolveElementReferences(origin: Element, reference: ElementReference, fromRoot = true): Element[] {
    const found = [reference].flat().flatMap((entry) => {
        if (typeof entry !== "string") return entry;
        try {
            return findElementsByExtendedSelector(origin, entry, fromRoot);
        } catch {
            logger.warnOnce(`"${entry}" is not a valid selector`, [origin.localName]);
            return [];
        }
    });
    return [...new Set(found)];
}

/** The first element `reference` names, or `null` when it names none. It warns once when it names several. */
export function tryResolveElementReference(origin: Element, reference: ElementReference): Element | null {
    const [first, ...rest] = resolveElementReferences(origin, reference);
    if (rest.length) {
        const quotedSelector = typeof reference === "string" ? `"${reference}" ` : "";
        logger.warnOnce(`${quotedSelector}matches ${rest.length + 1} elements, expected 1`, [origin.localName]);
    }
    return first ?? null;
}

export class ElementReferenceError extends KallistoError {
    constructor(
        readonly origin: Element,
        readonly reference: ElementReference,
    ) {
        super(
            `${origin.localName}: ${typeof reference === "string" ? `"${reference}"` : "the reference"} matches no element`,
        );
    }
}

/** The first element `reference` names. Throws an `ElementReferenceError` when it names none. */
export function resolveElementReference(origin: Element, reference: ElementReference): Element {
    const element = tryResolveElementReference(origin, reference);
    if (!element) throw new ElementReferenceError(origin, reference);
    return element;
}
