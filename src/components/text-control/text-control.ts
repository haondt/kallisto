import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import { bindAriaToContext, bindSeamlessToContext } from "../../core/form/bind.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { forwardTextHints } from "../../core/form/forward.ts";
import { type TextType, textProblems } from "../../core/form/validity.ts";
import { styles } from "./text-control.styles.ts";
import { K_TEXT_CONTROL } from "./text-control.tag.ts";
import "../status/status.ts";

export type TextInputType = TextType;

/**
 * A single line of text that takes part in its form.
 *
 * @fires change - when the value is committed, like a native input
 * @csspart input - the input
 */
@customElement(K_TEXT_CONTROL)
export class KTextControl extends KallistoFormControl implements Htmx4FormElement {
    static override styles = styles;
    static override readonly defaultAttributes = ["value"];

    @property() accessor value = "";
    @property() accessor placeholder = "";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor type: TextInputType = "text";
    @property() accessor autocomplete: string | null = null;
    @property() accessor inputmode = "";
    @property() accessor pattern: string | undefined;
    @property({ type: Number }) accessor minlength: number | undefined;
    @property({ type: Number }) accessor maxlength: number | undefined;
    @property({ type: Boolean }) accessor autoselect = false;

    constructor() {
        super();
        bindAriaToContext(this, () => this.anchorElement);
        forwardTextHints(this, () => this.anchorElement);
        bindSeamlessToContext(this, () => this.states);
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector("input");
    }

    protected check() {
        return textProblems(this.value, this);
    }

    protected get formValue() {
        return this.value;
    }

    protected resetValue() {
        this.value = this.getAttribute("value") ?? "";
    }

    select() {
        this.anchorElement?.select();
    }

    protected override firstUpdated(changed: Map<PropertyKey, unknown>) {
        super.firstUpdated(changed);
        if (this.autoselect) this.select();
    }

    protected renderControl() {
        return html`<input
            class="control"
            part="input"
            type=${this.type}
            .value=${this.value}
            placeholder=${this.placeholder}
            autocomplete=${this.autocomplete ?? "off"}
            inputmode=${ifDefined(this.inputmode || undefined)}
            maxlength=${ifDefined(this.maxlength)}
            ?required=${this.required}
            ?disabled=${this.disabled}
            @input=${(e: Event) => (this.value = (e.target as HTMLInputElement).value)}
            @change=${this.emitChange}
        />${this.renderStatus()}`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TEXT_CONTROL]: KTextControl;
    }
}
