import type { ReactiveControllerHost } from "lit";
import type { SwapAwareController } from "./base/element.ts";
import { findElementsByExtendedSelector } from "./dom.ts";
import { EventListeners } from "./listeners.ts";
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

type AnchorBindingHost = Anchored & ReactiveControllerHost & { renderRoot: HTMLElement | DocumentFragment };

/**
 * Keeps a host bound to its anchor: finds it before each render, and puts the host's listeners on it whenever it is a
 * different element than last time. The anchor is found again when the `anchor` slot changes, after an htmx swap and
 * after the host is moved.
 */
export class AnchorBinding implements SwapAwareController {
    #host: AnchorBindingHost;
    #addAnchorListeners: (anchor: Element, listeners: EventListeners) => void;
    #anchorListeners: EventListeners;
    #slotListeners: EventListeners;
    #element: Element | null = null;
    #isBound = false;

    constructor(
        host: AnchorBindingHost,
        /** Adds the host's listeners to the anchor, through `listeners`, which drops them when the anchor changes. */
        addAnchorListeners: (anchor: Element, listeners: EventListeners) => void = () => {},
    ) {
        this.#host = host;
        this.#addAnchorListeners = addAnchorListeners;
        this.#anchorListeners = new EventListeners(host);
        this.#slotListeners = new EventListeners(host);
        host.addController(this);
    }

    /** The anchor as of the last update. */
    get element() {
        return this.#element;
    }

    /** Adds the listeners again on the next update, for when what they listen for has changed. */
    rebind() {
        this.#isBound = false;
        this.#host.requestUpdate();
    }

    hostConnected() {
        this.#slotListeners.add(this.#host.renderRoot, "slotchange", (e) => {
            if ((e.target as HTMLSlotElement).name === "anchor") this.#host.requestUpdate();
        });
        this.#host.requestUpdate();
    }

    // The listeners on the anchor are dropped when the host disconnects.
    hostDisconnected() {
        this.#isBound = false;
    }

    hostUpdate() {
        const anchor = findAnchor(this.#host);
        if (anchor === this.#element && this.#isBound) return;
        this.#anchorListeners.clear();
        this.#element = anchor;
        this.#isBound = true;
        if (anchor) this.#addAnchorListeners(anchor, this.#anchorListeners);
    }

    // The swap can have replaced the anchor without touching the host.
    hostSwapCompleted() {
        this.#host.requestUpdate();
    }
}
