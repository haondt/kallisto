import type { ReactiveController } from "lit";
import type { KallistoElement } from "./base/element.ts";
import type { HtmxSwapListener } from "./base/htmx.ts";
import { type ElementReference, tryResolveElementReference } from "./dom/element-reference.ts";
import { EventListeners } from "./listeners.ts";
import { ElementObservers } from "./observe.ts";
import type { Releasable } from "./releasable.ts";

/**
 * The element `host` sits next to. That is the element in the host's `anchor` slot, or without one the first element
 * `anchor` names.
 */
export function findAnchor(host: HTMLElement, anchor: ElementReference | null): Element | null {
    const slotted = host.querySelector(':scope > [slot="anchor"]');
    if (slotted) return slotted;
    return anchor === null ? null : tryResolveElementReference(host, anchor);
}

/** A listener the host puts on its anchor. */
export type AnchorListener = { event: string; handler: EventListenerOrEventListenerObject };

/**
 * Keeps a host bound to its anchor: finds it before each render, and puts the host's listeners on it whenever it is a
 * different element than last time. The anchor is found again when the `anchor` slot changes, after an htmx swap and
 * after the host is moved. An `anchor` that names no element yet is looked for again as the document changes.
 */
export class AnchorBinding implements ReactiveController, HtmxSwapListener {
    #host: KallistoElement;
    #getAnchor: () => ElementReference | null;
    #getAnchorListeners: () => AnchorListener[];
    #anchorListeners: EventListeners;
    #slotListeners: EventListeners;
    #observers: ElementObservers;
    #awaitingAnchor: Releasable | null = null;
    #element: Element | null = null;
    #isBound = false;

    constructor(
        host: KallistoElement,
        options: {
            /** The host's `anchor`: an element or a selector, which the element in its `anchor` slot takes the place of. */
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
        this.#observers = new ElementObservers(host);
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
        this.#awaitingAnchor = null;
    }

    hostUpdate() {
        const reference = this.#getAnchor();
        const anchor = findAnchor(this.#host, reference);
        this.#awaitAnchorIfMissing(reference, anchor);
        if (anchor === this.#element && this.#isBound) return;
        this.#anchorListeners.clear();
        this.#element = anchor;
        this.#isBound = true;
        if (anchor)
            for (const { event, handler } of this.#getAnchorListeners())
                this.#anchorListeners.add(anchor, event, handler);
    }

    #awaitAnchorIfMissing(reference: ElementReference | null, anchor: Element | null) {
        if (anchor || !reference) {
            this.#awaitingAnchor?.release();
            this.#awaitingAnchor = null;
        } else if (!this.#awaitingAnchor) {
            this.#awaitingAnchor = this.#observers.observeMutationsUntilResolved(
                this.#host.getRootNode(),
                () => findAnchor(this.#host, this.#getAnchor()),
                () => {
                    this.#awaitingAnchor = null;
                    this.#host.requestUpdate();
                },
            );
        }
    }

    // The swap can have replaced the anchor without touching the host.
    hostSwapCompleted() {
        this.#host.requestUpdate();
    }
}
