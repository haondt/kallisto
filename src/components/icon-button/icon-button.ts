import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import "../button/button.ts";
import type { ButtonVariant } from "../button/button.ts";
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

    // The button is passive, so it only asks to toggle, and this element answers. Stopped here so listeners see this
    // element's own event and not the button's.
    #relayBeforeToggle = (e: KBeforeToggleEvent) => {
        if (e.target !== e.currentTarget) return;
        e.stopPropagation();
        if (!this.shouldProceed(new KBeforeToggleEvent(this, e.detail.state))) return;
        this.toggled = e.detail.state === TOGGLE_STATES.on;
        this.dispatchEvent(new KAfterToggleEvent(this, e.detail.state));
    };

    protected override render() {
        return html`<k-button variant="${this.variant}" color=${this.color} aria-label=${this.label || this.icon} ?disabled=${this.disabled} ?toggleable=${this.toggleable} ?toggled=${this.toggled} passive @k:before:toggle=${this.#relayBeforeToggle}>
            <k-icon name=${this.icon}></k-icon>
        </k-button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-icon-button": KIconButton;
    }
}
