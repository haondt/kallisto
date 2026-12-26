import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { property } from "../../core/base/property.ts";
import { KAfterValueEvent } from "../../core/events/common.ts";
import { bindAriaToContext } from "../../core/form/bind.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { type FormValue, KallistoFormControl } from "../../core/form/control.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import type { Problem } from "../../core/form/validity.ts";
import { styles } from "./custom-control.styles.ts";
import { K_CUSTOM_CONTROL } from "./custom-control.tag.ts";
import "../status/status.ts";

/** An element that holds a value, and may check it, the way a native field does. */
type ValuedElement = HTMLElement &
    Partial<Pick<HTMLInputElement, "defaultValue" | "validationMessage" | "validity" | "value" | "willValidate">>;

const VALIDITY_FLAGS = [
    "valueMissing",
    "typeMismatch",
    "patternMismatch",
    "tooLong",
    "tooShort",
    "rangeUnderflow",
    "rangeOverflow",
    "stepMismatch",
    "badInput",
    "customError",
] as const;

/**
 * Content of your own, made into a Kallisto control: it takes part in its form and shows its messages in a `k-field`.
 *
 * The control submits a value that it keeps. A native `input` or `change` event from the content sets it from the anchor's
 * `value`, and a `k:after:value` event from anywhere inside sets it from the event's `detail.value`: a string, `File`, `FormData`, or
 * `null` to submit nothing. The last one to write wins. The anchor is the element the control focuses, puts the ARIA
 * attributes, `required` and `disabled` on, and takes the constraints of: the `anchor` selector, or else the first
 * `input`, `textarea`, `select` or custom element with a `value`. A native anchor is taken out of the form so that it isn't
 * submitted twice.
 *
 * @slot - the content
 * @fires k:after:value - handled here: the content's new value, in `detail.value`
 */
@customElement(K_CUSTOM_CONTROL)
export class KCustomControl extends KallistoFormControl implements Htmx4FormElement {
    static override styles = styles;

    /** A selector for the anchor. */
    @property() accessor anchor = "";

    // What the content last gave the control; undefined until it has, when the anchor's own value stands in.
    #value: FormValue | undefined;
    // What reset restores when the anchor has no default of its own.
    #initial: FormValue = "";

    constructor() {
        super();
        bindAriaToContext(this, () => this.anchorElement);
        new ForwardAttributes(this, { target: () => this.anchorElement, names: ["required", "disabled"] });
        // Before the base class's listeners, which validate after the next update and need to find the new value.
        this.addEventListener("input", this.#readAnchorValue, { capture: true });
        this.addEventListener("change", this.#readAnchorValue, { capture: true });
        this.addEventListener(
            KAfterValueEvent.type,
            this.createDirectEventConsumer((e) => {
                this.#value = e.detail.value;
                this.requestUpdate();
            }),
        );
    }

    // Focus doesn't delegate to slotted content.
    override focus(options?: FocusOptions) {
        this.anchorElement?.focus(options);
    }

    /** What htmx sends; a `File` or `FormData` isn't sent. */
    get value() {
        const value = this.formValue;
        return typeof value === "string" ? value : null;
    }

    set value(value: string | null) {
        this.#value = value;
        const anchor = this.anchorElement as ValuedElement | null;
        if (anchor && "value" in anchor) anchor.value = value ?? "";
        this.requestUpdate();
    }

    protected get anchorElement() {
        if (this.anchor) return this.querySelector<HTMLElement>(this.anchor);
        for (const element of this.querySelectorAll<HTMLElement>("*")) {
            if (element.matches("input, textarea, select") || (element.localName.includes("-") && "value" in element))
                return element;
        }
        return null;
    }

    #readAnchorValue = () => {
        const anchor = this.anchorElement as ValuedElement | null;
        if (anchor && "value" in anchor) this.#value = anchor.value;
        this.requestUpdate();
    };

    // The browser's own message, in the browser's language, for the most important thing wrong.
    protected check(): Problem[] {
        const field = this.anchorElement as ValuedElement | null;
        if (!field?.validity || !field.willValidate || field.validity.valid) return [];
        const flag = VALIDITY_FLAGS.find((name) => field.validity?.[name]);
        return flag ? [{ flag, message: field.validationMessage ?? "" }] : [];
    }

    protected get formValue(): FormValue {
        if (this.#value !== undefined) return this.#value;
        return (this.anchorElement as ValuedElement | null)?.value ?? "";
    }

    protected resetValue() {
        const anchor = this.anchorElement as ValuedElement | null;
        const restored = typeof anchor?.defaultValue === "string" ? anchor.defaultValue : this.#initial;
        this.#value = restored;
        if (anchor && "value" in anchor && typeof restored === "string") anchor.value = restored;
        this.requestUpdate();
    }

    // A form of `""` names no form, so a native element is left out of the form and its checks, and this control
    // answers for both.
    #adopt() {
        const anchor = this.anchorElement;
        if (anchor && "form" in anchor) anchor.setAttribute("form", "");
        this.requestUpdate();
    }

    override reconnectedCallback() {
        super.reconnectedCallback();
        if (this.hasUpdated) this.#adopt();
    }

    protected override firstUpdated(changed: Map<PropertyKey, unknown>) {
        super.firstUpdated(changed);
        this.#initial = this.formValue;
        this.#adopt();
    }

    protected renderControl() {
        return html`<slot @slotchange=${() => this.#adopt()}></slot>${this.renderStatus()}`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CUSTOM_CONTROL]: KCustomControl;
    }
}
