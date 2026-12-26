import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { property } from "../../core/base/property.ts";
import { bindAriaToContext } from "../../core/form/bind.ts";
import type { Htmx4Checkable } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { missingProblem } from "../../core/form/validity.ts";
import { styles } from "./checkbox-control.styles.ts";
import { K_CHECKBOX_CONTROL } from "./checkbox-control.tag.ts";
import "../status/status.ts";

/**
 * A checkbox that takes part in its form (see `KallistoFormControl`). Checked, it submits its `value`; unchecked, it
 * submits nothing. With `required` it must be checked.
 *
 * @fires change - when it is checked or unchecked
 * @csspart box - the box
 */
@customElement(K_CHECKBOX_CONTROL)
export class KCheckboxControl extends KallistoFormControl implements Htmx4Checkable {
    static override styles = styles;
    static override readonly defaultAttributes = ["checked"];

    /** The `checked` attribute is the default state, so it isn't reflected from the property. */
    @property({ type: Boolean }) accessor checked = false;
    @property() accessor value = "on";
    /** Text beside the box. Clicking it toggles the box. */
    @property() accessor label = "";

    constructor() {
        super();
        bindAriaToContext(
            this,
            () => this.anchorElement,
            () => !this.label,
        );
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector("input");
    }

    protected check() {
        return this.required && !this.checked ? [missingProblem("valueMissingCheckbox")] : [];
    }

    protected get formValue() {
        return this.checked ? this.value : null;
    }

    protected resetValue() {
        this.checked = this.hasAttribute("checked");
    }

    protected renderControl() {
        return html`<div class="row">
            <label class="check">
                <input
                    type="checkbox"
                    .checked=${this.checked}
                    ?required=${this.required}
                    ?disabled=${this.disabled}
                    @change=${(e: Event) => {
                        this.checked = (e.target as HTMLInputElement).checked;
                        this.emitChange();
                    }}
                /><span class="box control" part="box"></span
                >${this.label ? html`<span part="label">${this.label}</span>` : nothing}
            </label>
            ${this.renderStatus()}
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CHECKBOX_CONTROL]: KCheckboxControl;
    }
}
