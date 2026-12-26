import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { KAfterValidateEvent } from "../../core/events/common.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { styles } from "./form.styles.ts";
import { K_FORM } from "./form.tag.ts";

const MULTIPART_FORM_DATA = "multipart/form-data";

/**
 * The way to use Kallisto controls in a form: it contains the `<form>`, which the page supplies. It
 * - focuses the first invalid control when the form is submitted. Kallisto controls halt `invalid` events to prevent
 *   the native bubble from showing, so it listens for `k:after:validate` to do that itself
 * - sends the form as `multipart/form-data` when it holds a file, unless the form or its submitter has an `enctype`
 *
 * @slot - the form
 */
@customElement(K_FORM)
export class KForm extends KallistoElement {
    static override styles = styles;

    constructor() {
        super();
        this.addEventListener(KAfterValidateEvent.type, this.#focusFirstInvalidControlHandler);
        // Capturing, so the encoding is set before anything that reads it, such as htmx, handles the submit.
        this.addEventListener("submit", this.#useMultipartForFiles, { capture: true });
    }

    // A file only travels as multipart/form-data, which the browser otherwise sends as the file's name.
    #useMultipartForFiles = (e: SubmitEvent) => {
        const form = e.target;
        if (!(form instanceof HTMLFormElement) || form.closest(this.localName) !== this) return;
        if (form.hasAttribute("enctype") || e.submitter?.hasAttribute("formenctype")) return;
        if ([...new FormData(form).values()].some((value) => typeof value !== "string"))
            form.enctype = MULTIPART_FORM_DATA;
    };

    // The browser checks every invalid control in tree order, so the first one is the one to focus.
    #focusFirstInvalidControlHandler = (e: KAfterValidateEvent) => {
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
        [K_FORM]: KForm;
    }
}
