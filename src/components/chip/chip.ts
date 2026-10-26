import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { KDeleteEvent } from "../../core/events.ts";
import "../icon/icon.ts";
import { styles } from "./chip.styles.ts";

export const chipVariants = ["default", "fill", "border", "outline", "ghost", "borderless"] as const;
export type ChipVariant = (typeof chipVariants)[number];
export const chipColors = [
    "text-strong",
    "text",
    "text-weak",
    "primary",
    "border",
    "background-strong",
    "chip-background",
] as const;
export type ChipColor = (typeof chipColors)[number];

/**
 * A small tag: optional label segment, the text, and an optional delete button.
 * With a `name`, its `value` is submitted with the enclosing form.
 *
 * @slot - the text
 * @fires k:delete - before a delete-button click removes the chip; cancelable
 */
@customElement("k-chip")
export class KChip extends KallistoElement {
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

    get form() {
        return this.#internals.form;
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        if (changed.has("value")) this.#internals.setFormValue(this.value);
    }

    #onDelete() {
        const proceed = this.dispatchEvent(new KDeleteEvent(this));
        if (proceed) this.remove();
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
                          aria-label="Remove"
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
