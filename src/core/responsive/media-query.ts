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
        this.#list.addEventListener("change", this.#onChange);
    }

    hostDisconnected() {
        this.#list.removeEventListener("change", this.#onChange);
    }

    #onChange = () => this.host.requestUpdate();
}
