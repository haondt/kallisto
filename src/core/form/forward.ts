import type { ReactiveController, ReactiveControllerHost } from "lit";

export const TEXT_HINT_ATTRIBUTES = ["autocapitalize", "autocorrect", "spellcheck"] as const;

export interface ForwardOptions {
    /** The element that receives the attributes. */
    target: () => Element | null;
    /** The elements to forward */
    names: readonly string[];
}

/**
 * Synchronizes attributes from the host to an inner (target) element, to help with assistive technology, browser behavior,
 * or other needs. Any pre-existing attributes on the target are left alone.
 */
export class ForwardAttributes implements ReactiveController {
    #host: ReactiveControllerHost & HTMLElement;
    #options: ForwardOptions;
    #applied = new Set<string>();
    #observer = new MutationObserver(() => this.update());

    constructor(host: ReactiveControllerHost & HTMLElement, options: ForwardOptions) {
        this.#host = host;
        this.#options = options;
        host.addController(this);
    }

    hostConnected() {
        this.#observer.observe(this.#host, { attributes: true, attributeFilter: [...this.#options.names] });
    }

    hostDisconnected() {
        this.#observer.disconnect();
    }

    hostUpdated() {
        this.update();
    }

    update() {
        const target = this.#options.target();
        if (!target) return;
        for (const name of this.#options.names) {
            const value = this.#host.getAttribute(name);
            if (value !== null) {
                target.setAttribute(name, value);
                this.#applied.add(name);
            } else if (this.#applied.delete(name)) {
                target.removeAttribute(name);
            }
        }
    }
}

/** For a control that takes text: passes on `autocapitalize`, `autocorrect` and `spellcheck`. */
export function forwardTextHints(host: ReactiveControllerHost & HTMLElement, target: () => Element | null) {
    return new ForwardAttributes(host, { target, names: TEXT_HINT_ATTRIBUTES });
}
