import type { ReactiveController, ReactiveControllerHost } from "lit";
import { KCodeLanguageEvent } from "../events/code.ts";
import { Prism } from "./prism.ts";

/** Re-renders an element that highlights code when the language it was given gets registered after it first rendered. */
export class ReloadOnLanguageController implements ReactiveController {
    constructor(private host: ReactiveControllerHost & { language: string }) {
        host.addController(this);
    }

    hostConnected() {
        document.addEventListener(KCodeLanguageEvent.type, this.#reloadIfLanguageIsRegistered);
    }

    hostDisconnected() {
        document.removeEventListener(KCodeLanguageEvent.type, this.#reloadIfLanguageIsRegistered);
    }

    #reloadIfLanguageIsRegistered = () => {
        if (this.host.language in Prism.languages) this.host.requestUpdate();
    };
}
