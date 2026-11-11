import type { ReactiveController, ReactiveControllerHost } from "lit";
import { EventListeners } from "./listeners.ts";

/**
 * Calls `dismiss` when a pointer presses outside the host, while `isOpen` returns true. It checks `isOpen` after each
 * host update, so the host needs no code of its own to start or stop listening.
 */
export class DismissOnOutsidePress implements ReactiveController {
    #host: ReactiveControllerHost & EventTarget;
    #isOpen: () => boolean;
    #dismiss: () => void;
    #listeners: EventListeners;
    #listening = false;

    constructor(host: ReactiveControllerHost & EventTarget, isOpen: () => boolean, dismiss: () => void) {
        this.#host = host;
        this.#isOpen = isOpen;
        this.#dismiss = dismiss;
        this.#listeners = new EventListeners(host);
        host.addController(this);
    }

    hostUpdated() {
        const open = this.#isOpen();
        if (open === this.#listening) return;
        this.#listening = open;
        if (open) this.#listeners.add(document, "pointerdown", this.#onPointerDown);
        else this.#listeners.clear();
    }

    hostDisconnected() {
        this.#listening = false;
    }

    #onPointerDown = (e: Event) => {
        if (!e.composedPath().includes(this.#host)) this.#dismiss();
    };
}
