import type { ReactiveController, ReactiveControllerHost } from "lit";

/**
 * Listeners on other targets (the document, the window, an ancestor) that a component adds and drops together. They are
 * also dropped when the component disconnects, so it needs no `disconnectedCallback` for them.
 */
export class EventListeners implements ReactiveController {
    #controller: AbortController | null = null;

    constructor(host: ReactiveControllerHost) {
        host.addController(this);
    }

    add(
        target: EventTarget,
        type: string,
        handler: EventListenerOrEventListenerObject,
        options: Omit<AddEventListenerOptions, "signal"> = {},
    ) {
        this.#controller ??= new AbortController();
        target.addEventListener(type, handler, { ...options, signal: this.#controller.signal });
    }

    /** Removes every listener added since the last clear from its target, so none fire again, and forgets them. It can be used again. */
    clear() {
        this.#controller?.abort();
        this.#controller = null;
    }

    hostDisconnected() {
        this.clear();
    }
}
