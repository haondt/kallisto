import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { KAfterDeleteEvent, KBeforeDeleteEvent } from "../../core/events/common.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import "../icon/icon.ts";
import { styles } from "./chip.styles.ts";

export const CHIP_VARIANTS = ["default", "fill", "border", "outline", "ghost", "borderless"] as const;
export type ChipVariant = (typeof CHIP_VARIANTS)[number];
export const CHIP_COLORS = [
    "text-strong",
    "text",
    "text-weak",
    "primary",
    "border",
    "background-strong",
    "chip-background",
] as const;
export type ChipColor = (typeof CHIP_COLORS)[number];

/**
 * A small tag: optional label segment, the text, and an optional delete button.
 * With a `name`, its `value` is submitted with the enclosing form.
 *
 * @slot - the text
 * @fires k:before:delete - before a delete-button click removes the chip; cancelable
 * @fires k:after:delete - after the chip was removed, on the element it was in
 */
@customElement("k-chip")
export class KChip extends KallistoElement implements Htmx4FormElement {
    static override styles = styles;
    static formAssociated = true;

    @property({ reflect: true }) accessor variant: ChipVariant = "default";
    @property({ reflect: true }) accessor color: ChipColor = "text";
    @property() accessor label: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor monospace = false;
    @property({ type: Boolean, reflect: true }) accessor deletable = false;
    @property({ reflect: true }) accessor name: string | null = null;
    @property() accessor value: string | null = null;

    #internals = this.attachInternals();

    constructor() {
        super();
        new LanguageController(this);
    }

    get form() {
        return this.#internals.form;
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        if (changed.has("value")) this.#internals.setFormValue(this.value);
    }

    #onDelete() {
        if (!this.shouldProceed(new KBeforeDeleteEvent(this))) return;
        const parent = this.parentNode;
        this.remove();
        parent?.dispatchEvent(new KAfterDeleteEvent(this));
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
                          @click=${this.#onDelete}
                      >
                          <k-icon name="x"></k-icon>
                      </button>`
                    : nothing
            }`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-chip": KChip;
    }
}
