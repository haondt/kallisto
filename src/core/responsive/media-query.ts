import type { ReactiveController, ReactiveControllerHost } from "lit";
import { BREAKPOINTS, type Breakpoint } from "./breakpoints.ts";

/** Tracks a named breakpoint and re-renders the host when it changes. */
export class MediaQuery implements ReactiveController {
    #list: MediaQueryList;

    constructor(
        private host: ReactiveControllerHost,
        breakpoint: Breakpoint,
    ) {
        this.#list = window.matchMedia(`screen and ${BREAKPOINTS[breakpoint]}`);
        host.addController(this);
    }

    get matches() {
        return this.#list.matches;
    }

    hostConnected() {
        this.#list.addEventListener("change", this.#requestHostUpdate);
    }

    hostDisconnected() {
        this.#list.removeEventListener("change", this.#requestHostUpdate);
    }

    #requestHostUpdate = () => this.host.requestUpdate();
}
