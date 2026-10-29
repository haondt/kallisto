import type { TemplateResult } from "lit";
import { property } from "lit/decorators.js";
import { KallistoElement } from "../base/element.ts";
import { KValidateEvent } from "../events.ts";
import { LanguageController } from "../i18n/controller.ts";
import { t } from "../i18n/index.ts";
import { formStyles } from "./styles.ts";
import type { Problem } from "./validity.ts";

const forwarded_attributes = [
    "aria-label",
    "aria-description",
    "aria-invalid",
    "autocapitalize",
    "autocorrect",
    "spellcheck",
];

/**
 * The base of Kallisto's form controls.
 */
export abstract class KallistoFormElement extends KallistoElement {
    static override styles = formStyles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };
    static formAssociated = true;

    // Properties only so Lit observes these attributes and updates; `updated` copies them to the inner control.
    static {
        for (const attribute of forwarded_attributes) {
            KallistoFormElement.createProperty(`forwarded ${attribute}`, { attribute });
        }
    }

    @property({ reflect: true }) accessor name = "";
    @property({ type: Boolean, reflect: true }) accessor required = false;
    @property({ type: Boolean, reflect: true }) accessor disabled = false;

    #internals = this.attachInternals();
    #customMessage = "";
    #validationMessages: string[] = [];

    /** The element a user focuses, which the validation message points at and which the ARIA attributes go on. */
    protected abstract get anchor(): HTMLElement | null;
    /** Everything wrong with the current value, most important first. */
    protected abstract check(): Problem[];
    protected abstract get formValue(): File | string | FormData | null;
    protected abstract resetValue(): void;
    protected abstract renderControl(): TemplateResult;

    get form() {
        return this.#internals.form;
    }
    get validity() {
        return this.#internals.validity;
    }
    get validationMessage() {
        return this.#validationMessages[0] ?? "";
    }
    get validationMessages() {
        return [...this.#validationMessages];
    }
    get willValidate() {
        return this.#internals.willValidate;
    }
    checkValidity() {
        this.#syncValidity();
        return this.#internals.checkValidity();
    }
    reportValidity() {
        this.#syncValidity();
        return this.#internals.reportValidity();
    }
    setCustomValidity(message: string) {
        this.#customMessage = message;
        this.#syncValidity();
    }
    clearCustomValidity() {
        this.setCustomValidity("");
    }

    constructor() {
        super();
        new LanguageController(this, () => {
            this.requestUpdate();
            this.#syncValidity();
        });
        // `:user-invalid` doesn't apply to custom elements, so the error styling waits for the `touched` state instead.
        this.addEventListener("invalid", this.#touch);
        this.addEventListener(KValidateEvent.type, this.#touch);
        this.addEventListener("focusout", this.#touch);
    }

    #touch = () => this.#internals.states?.add("touched");

    protected emitChange() {
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    }

    override connectedCallback() {
        super.connectedCallback();
        this.#internals.setFormValue(this.formValue);
    }

    protected override firstUpdated(changed: Map<PropertyKey, unknown>) {
        super.firstUpdated(changed);
        if (this.autofocus) this.focus();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        super.updated(changed);
        this.#internals.setFormValue(this.formValue);
        this.#syncValidity();
        this.#forwardAria();
    }

    #passed = new Set<string>();

    // Only what it passed on is taken back, so attributes the control's own template sets on the element inside stay.
    #forwardAria() {
        const target = this.anchor;
        if (!target) return;
        for (const name of forwarded_attributes) {
            const value = this.getAttribute(name);
            if (value !== null) {
                target.setAttribute(name, value);
                this.#passed.add(name);
            } else if (this.#passed.delete(name)) {
                target.removeAttribute(name);
            }
        }
    }

    // A message set from outside comes first, then the control's own problems.
    #syncValidity() {
        if (!this.hasUpdated) return;
        const problems = this.#customMessage
            ? [{ flag: "customError", message: this.#customMessage } satisfies Problem, ...this.check()]
            : this.check();
        this.#validationMessages = problems.map((p) => (typeof p.message === "string" ? p.message : t(p.message)));
        const [first] = this.#validationMessages;
        if (first === undefined) return this.#internals.setValidity({});
        const flags: ValidityStateFlags = {};
        for (const { flag } of problems) flags[flag] = true;
        this.#internals.setValidity(flags, first, this.anchor ?? undefined);
    }

    formResetCallback() {
        this.resetValue();
        this.#internals.states?.delete("touched");
    }

    formDisabledCallback(disabled: boolean) {
        this.disabled = disabled;
    }

    protected override render() {
        return this.renderControl();
    }
}
