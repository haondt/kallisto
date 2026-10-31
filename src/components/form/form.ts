import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { KValidateEvent } from "../../core/events.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { styles } from "./form.styles.ts";

/**
 * Wraps a `<form>` and, when it is submitted with invalid controls, focuses the first one.
 * Kallisto controls halt `invalid` events to prevent the native bubble from showing, so <k-form>
 * must listen for k:valid envents handle focusing the first invalid control.
 *
 * @slot - the form
 */
@customElement("k-form")
export class KForm extends KallistoElement {
    static override styles = styles;

    constructor() {
        super();
        this.addEventListener(KValidateEvent.type, this.#onValidate);
    }

    // The browser checks every invalid control in tree order, so the first one is the one to focus.
    #onValidate = (e: KValidateEvent) => {
        if (!e.detail.requestsFocus) return;
        const control = e.target as KallistoFormControl;
        const first = [...(control.form?.elements ?? [])].find(
            (el) => el instanceof KallistoFormControl && el.willValidate && el.problems.length > 0,
        );
        // A control with a server-rendered `error` reports before the page has rendered it, and it can't take focus until then.
        if (first === control) requestAnimationFrame(() => control.focus());
    };

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-form": KForm;
    }
}
