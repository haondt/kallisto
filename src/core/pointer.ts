import type { ReactiveController, ReactiveControllerHost } from "lit";
import { EventListeners } from "./listeners.ts";

/**
 * Calls `dismiss` when a pointer presses outside the host, while `isOpen` returns true. It checks `isOpen` after each
 * host update, so the host needs no code of its own to start or stop listening. A press on `getInside()`, an element
 * outside the host that belongs to it, doesn't count as outside. A press on `getBackdrop()`, an element inside the host
 * that is all there is to press around the content (a modal dialog's backdrop is a press on the dialog itself), counts
 * as outside.
 */
export class DismissOnOutsidePress implements ReactiveController {
    #host: ReactiveControllerHost & EventTarget;
    #isOpen: () => boolean;
    #dismiss: () => void;
    #getInside: () => Element | null;
    #getBackdrop: () => Element | null;
    #listeners: EventListeners;
    #listening = false;

    constructor(
        host: ReactiveControllerHost & EventTarget,
        isOpen: () => boolean,
        dismiss: () => void,
        getInside: () => Element | null = () => null,
        getBackdrop: () => Element | null = () => null,
    ) {
        this.#host = host;
        this.#isOpen = isOpen;
        this.#dismiss = dismiss;
        this.#getInside = getInside;
        this.#getBackdrop = getBackdrop;
        this.#listeners = new EventListeners(host);
        host.addController(this);
    }

    hostUpdated() {
        const open = this.#isOpen();
        if (open === this.#listening) return;
        this.#listening = open;
        if (open) this.#listeners.add(document, "pointerdown", this.#dismissOnOutsidePress);
        else this.#listeners.clear();
    }

    hostDisconnected() {
        this.#listening = false;
    }

    #dismissOnOutsidePress = (e: Event) => {
        const path = e.composedPath();
        const inside = this.#getInside();
        const isOutside = !path.includes(this.#host) && !(inside && path.includes(inside));
        if (isOutside || path[0] === this.#getBackdrop()) this.#dismiss();
    };
}
