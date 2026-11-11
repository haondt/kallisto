import type { ReactiveController, ReactiveControllerHost } from "lit";
import { listenForLanguageChange } from "./index.ts";

/**
 * Keeps an element that shows translated text up to date: while it is connected, it calls `refreshTranslatedText` (by default, a
 * re-render) when the language of the page changes, or a translation it uses is registered.
 */
export class LanguageController implements ReactiveController {
    #stop: (() => void) | undefined;

    constructor(
        host: ReactiveControllerHost,
        private refreshTranslatedText: () => void = () => host.requestUpdate(),
    ) {
        host.addController(this);
    }

    hostConnected() {
        this.#stop = listenForLanguageChange(this.refreshTranslatedText);
    }

    hostDisconnected() {
        this.#stop?.();
        this.#stop = undefined;
    }
}
