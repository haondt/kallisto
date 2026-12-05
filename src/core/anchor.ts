import type { ReactiveController } from "lit";
import type { KallistoElement } from "./base/element.ts";
import type { HtmxSwapListener } from "./base/htmx.ts";
import { type ElementReference, tryResolveElementReference } from "./dom/element-reference.ts";
import { EventListeners } from "./listeners.ts";

/**
 * The element `host` sits next to. That is the first element `anchor` names. Without an `anchor`, it is the element in the
 * host's `anchor` slot.
 */
export function findAnchor(host: HTMLElement, anchor: ElementReference | null): Element | null {
    if (anchor) return tryResolveElementReference(host, anchor);
    return host.querySelector(':scope > [slot="anchor"]');
}

/** A listener the host puts on its anchor. */
export type AnchorListener = { event: string; handler: EventListenerOrEventListenerObject };

/**
 * Keeps a host bound to its anchor: finds it before each render, and puts the host's listeners on it whenever it is a
 * different element than last time. The anchor is found again when the `anchor` slot changes, after an htmx swap and
 * after the host is moved.
 */
export class AnchorBinding implements ReactiveController, HtmxSwapListener {
    #host: KallistoElement;
    #getAnchor: () => ElementReference | null;
    #getAnchorListeners: () => AnchorListener[];
    #anchorListeners: EventListeners;
    #slotListeners: EventListeners;
    #element: Element | null = null;
    #isBound = false;

    constructor(
        host: KallistoElement,
        options: {
            /** The host's `anchor`: an element, a selector, or none to use the element in its `anchor` slot. */
            getAnchor: () => ElementReference | null;
            /** The host's listeners for the anchor, which are dropped when the anchor changes. */
            getAnchorListeners?: () => AnchorListener[];
        },
    ) {
        this.#host = host;
        this.#getAnchor = options.getAnchor;
        this.#getAnchorListeners = options.getAnchorListeners ?? (() => []);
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
        const anchor = findAnchor(this.#host, this.#getAnchor());
        if (anchor === this.#element && this.#isBound) return;
        this.#anchorListeners.clear();
        this.#element = anchor;
        this.#isBound = true;
        if (anchor)
            for (const { event, handler } of this.#getAnchorListeners())
                this.#anchorListeners.add(anchor, event, handler);
    }

    // The swap can have replaced the anchor without touching the host.
    hostSwapCompleted() {
        this.#host.requestUpdate();
    }
}
