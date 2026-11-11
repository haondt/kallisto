import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import type { Color } from "../../core/colors.ts";
import "../button/button.ts";
import type { ButtonVariant, KButton } from "../button/button.ts";
import "../icon/icon.ts";
import { styles } from "./icon-button.styles.ts";

/**
 * A `k-button` with only an icon, sized for the corner of a block. Listen for `click` on the element.
 */
@customElement("k-icon-button")
export class KIconButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    /** The name of a `k-icon`. */
    @property() accessor icon = "";
    /** The button's accessible name. There is no visible text, so it defaults to the icon's name. */
    @property() accessor label = "";
    @property() accessor color: Color = "text";
    @property() accessor variant: ButtonVariant = "ghost";
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor toggleable = false;
    @property({ type: Boolean, reflect: true }) accessor toggled = false;

    // The button toggles itself, so this element takes its state from it.
    #syncToggled(e: Event) {
        this.toggled = (e.currentTarget as KButton).toggled;
    }

    protected override render() {
        return html`<k-button variant="${this.variant}" color=${this.color} aria-label=${this.label || this.icon} ?disabled=${this.disabled} ?toggleable=${this.toggleable} ?toggled=${this.toggled} @click=${this.#syncToggled}>
            <k-icon name=${this.icon}></k-icon>
        </k-button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-icon-button": KIconButton;
    }
}
