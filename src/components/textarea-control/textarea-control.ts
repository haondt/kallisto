import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import { bindAriaToContext, bindSeamlessToContext } from "../../core/form/bind.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { forwardTextHints } from "../../core/form/forward.ts";
import { textProblems } from "../../core/form/validity.ts";
import { styles } from "./textarea-control.styles.ts";
import { K_TEXTAREA_CONTROL } from "./textarea-control.tag.ts";
import "../status/status.ts";

/**
 * Multi-line text that takes part in its form (see `KallistoFormControl`), with the same constraints as `k-text-control`.
 *
 * @fires change - when the value is committed, like a native textarea
 * @csspart textarea - the textarea
 */
@customElement(K_TEXTAREA_CONTROL)
export class KTextareaControl extends KallistoFormControl implements Htmx4FormElement {
    static override styles = styles;
    static override readonly defaultAttributes = ["value"];

    @property() accessor value = "";
    @property() accessor placeholder = "";
    @property({ type: Number }) accessor rows = 3;
    @property() accessor autocomplete: string | null = null;
    @property({ type: Number }) accessor minlength: number | undefined;
    @property({ type: Number }) accessor maxlength: number | undefined;
    /** Selects the text once, when it first renders. */
    @property({ type: Boolean }) accessor autoselect = false;
    /** Grows to fit the text, in place of the resize handle. */
    @property({ type: Boolean, reflect: true }) accessor autogrow = false;

    constructor() {
        super();
        bindAriaToContext(this, () => this.anchorElement);
        forwardTextHints(this, () => this.anchorElement);
        bindSeamlessToContext(this, () => this.states);
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector("textarea");
    }

    protected check() {
        return textProblems(this.value, this);
    }

    protected get formValue() {
        return this.value;
    }

    // The `value` attribute is the default value, so it isn't reflected from the property.
    protected resetValue() {
        this.value = this.getAttribute("value") ?? "";
    }

    /** Selects the text. */
    select() {
        this.anchorElement?.select();
    }

    protected override firstUpdated(changed: Map<PropertyKey, unknown>) {
        super.firstUpdated(changed);
        if (this.autoselect) this.select();
    }

    protected renderControl() {
        return html`<textarea
            class="control"
            part="textarea"
            rows=${this.rows}
            .value=${this.value}
            placeholder=${this.placeholder}
            autocomplete=${this.autocomplete ?? "off"}
            maxlength=${ifDefined(this.maxlength)}
            ?required=${this.required}
            ?disabled=${this.disabled}
            @input=${(e: Event) => (this.value = (e.target as HTMLTextAreaElement).value)}
            @change=${this.emitChange}
        ></textarea>${this.renderStatus()}`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TEXTAREA_CONTROL]: KTextareaControl;
    }
}
