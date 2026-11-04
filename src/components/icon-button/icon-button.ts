import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../button/button.ts";
import type { ButtonColor, ButtonVariant } from "../button/button.ts";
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
    @property() accessor color: ButtonColor = "text-weak";
    @property() accessor variant: ButtonVariant = "ghost";

    protected override render() {
        return html`<k-button variant="${this.variant}" color=${this.color}>
            <k-icon name=${this.icon} label=${this.label || this.icon}></k-icon>
        </k-button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-icon-button": KIconButton;
    }
}
