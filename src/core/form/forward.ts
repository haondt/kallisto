import type { ReactiveController, ReactiveControllerHost } from "lit";
import { ElementObservers } from "../observe.ts";

export const TEXT_HINT_ATTRIBUTES = ["autocapitalize", "autocorrect", "spellcheck"] as const;
/** What a text control's hints are while the host doesn't set them. */
export const TEXT_HINT_DEFAULTS = { autocorrect: "off", spellcheck: "false" } as const;

export interface ForwardOptions {
    /** The element that receives the attributes. */
    target: () => Element | null;
    /** The elements to forward */
    names: readonly string[];
    /** The value the target gets for an attribute the host doesn't have. */
    defaults?: Readonly<Record<string, string>>;
}

/**
 * Synchronizes attributes from the host to an inner (target) element, to help with assistive technology, browser behavior,
 * or other needs. Any pre-existing attributes on the target are left alone.
 */
export class ForwardAttributes implements ReactiveController {
    #host: ReactiveControllerHost & HTMLElement;
    #options: ForwardOptions;
    #applied = new Set<string>();

    constructor(host: ReactiveControllerHost & HTMLElement, options: ForwardOptions) {
        this.#host = host;
        this.#options = options;
        new ElementObservers(host).observeHostMutations({ attributes: true, attributeFilter: [...options.names] }, () =>
            this.update(),
        );
        host.addController(this);
    }

    hostUpdated() {
        this.update();
    }

    update() {
        const target = this.#options.target();
        if (!target) return;
        for (const name of this.#options.names) {
            const value = this.#host.getAttribute(name) ?? this.#options.defaults?.[name];
            if (value != null) {
                target.setAttribute(name, value);
                this.#applied.add(name);
            } else if (this.#applied.delete(name)) {
                target.removeAttribute(name);
            }
        }
    }
}

/**
 * For a control that takes text: passes on `autocapitalize`, `autocorrect` and `spellcheck`. Autocorrect and spellcheck
 * are off unless the host sets them.
 */
export function forwardTextHints(host: ReactiveControllerHost & HTMLElement, target: () => Element | null) {
    return new ForwardAttributes(host, { target, names: TEXT_HINT_ATTRIBUTES, defaults: TEXT_HINT_DEFAULTS });
}
