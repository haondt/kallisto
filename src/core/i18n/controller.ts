import type { ReactiveController, ReactiveControllerHost } from "lit";
import { onLanguageChange } from "./index.ts";

/**
 * Keeps an element that shows translated text up to date: while it is connected, it calls `onChange` (by default, a
 * re-render) when the language of the page changes, or a translation it uses is registered.
 */
export class LanguageController implements ReactiveController {
    #stop: (() => void) | undefined;

    constructor(
        host: ReactiveControllerHost,
        private onChange: () => void = () => host.requestUpdate(),
    ) {
        host.addController(this);
    }

    hostConnected() {
        this.#stop = onLanguageChange(this.onChange);
    }

    hostDisconnected() {
        this.#stop?.();
        this.#stop = undefined;
    }
}
