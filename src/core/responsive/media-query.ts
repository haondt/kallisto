import type { ReactiveController, ReactiveControllerHost } from "lit";
import { type Breakpoint, breakpoints } from "./breakpoints.ts";

/** Tracks a named breakpoint and re-renders the host when it changes. */
export class MediaQuery implements ReactiveController {
    #list: MediaQueryList;

    constructor(
        private host: ReactiveControllerHost,
        breakpoint: Breakpoint,
    ) {
        this.#list = window.matchMedia(`screen and ${breakpoints[breakpoint]}`);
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
