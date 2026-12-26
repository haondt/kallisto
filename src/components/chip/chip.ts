import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KAfterDeleteEvent, KBeforeDeleteEvent } from "../../core/events/common.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import "../icon/icon.ts";
import { styles } from "./chip.styles.ts";
import { K_CHIP } from "./chip.tag.ts";

export const CHIP_VARIANTS = {
    default: "default",
    fill: "fill",
    border: "border",
    outline: "outline",
    ghost: "ghost",
    borderless: "borderless",
} as const;
export type ChipVariant = (typeof CHIP_VARIANTS)[keyof typeof CHIP_VARIANTS];
export const CHIP_COLORS = {
    textStrong: "text-strong",
    text: "text",
    textWeak: "text-weak",
    primary: "primary",
    border: "border",
    backgroundStrong: "background-strong",
    chipBackground: "chip-background",
} as const;
export type ChipColor = (typeof CHIP_COLORS)[keyof typeof CHIP_COLORS];

/**
 * A small tag: optional label segment, the text, and an optional delete button.
 * With a `name`, its `value` is submitted with the enclosing form.
 *
 * @slot - the text
 * @fires k:before:delete - before a delete-button click removes the chip; cancelable
 * @fires k:after:delete - after the chip was removed, on the element it was in
 */
@customElement(K_CHIP)
export class KChip extends KallistoElement implements Htmx4FormElement {
    static override styles = styles;
    static formAssociated = true;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: ChipVariant = "default";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: ChipColor = "text";
    @property() accessor label: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor monospace = false;
    @property({ type: Boolean, reflect: true }) accessor deletable = false;
    @property({ reflect: true }) accessor name: string | null = null;
    @property() accessor value: string | null = null;

    constructor() {
        super();
        new LanguageController(this);
    }

    get form() {
        return this.elementInternals.form;
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        if (changed.has("value")) this.elementInternals.setFormValue(this.value);
    }

    #deleteChip() {
        if (!this.shouldProceed(new KBeforeDeleteEvent(this, this))) return;
        const parent = this.parentNode;
        this.remove();
        parent?.dispatchEvent(new KAfterDeleteEvent(this, this));
    }

    protected override render() {
        return html`${this.label === null ? nothing : html`<span part="label" class="segment label">${this.label}</span>`}<span
                part="text"
                class="segment text"
                ><slot></slot></span
            >${
                this.deletable
                    ? html`<button
                          part="delete"
                          class="segment delete"
                          type="button"
                          aria-label=${t(msg("chipRemove"))}
                          @click=${this.#deleteChip}
                      >
                          <k-icon name="x"></k-icon>
                      </button>`
                    : nothing
            }`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CHIP]: KChip;
    }
}
