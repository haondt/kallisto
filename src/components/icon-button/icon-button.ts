import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { ProxyEvents } from "../../core/events/proxy.ts";
import { K_BUTTON } from "../button/button.tag.ts";
import "../button/button.ts";
import type { ButtonVariant } from "../button/button.spec.ts";
import "../icon/icon.ts";
import { styles } from "./icon-button.styles.ts";
import { K_ICON_BUTTON } from "./icon-button.tag.ts";

/**
 * A `k-button` with only an icon, sized for the corner of a block. Listen for `click` on the element.
 */
@customElement(K_ICON_BUTTON)
export class KIconButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    /** The name of a `k-icon`. */
    @property() accessor icon = "";
    /** The button's accessible name. There is no visible text, so it defaults to the icon's name. */
    @property() accessor label = "";
    @property({ emptyMeansOmitted: true }) accessor color: Color = "text";
    @property({ emptyMeansOmitted: true }) accessor variant: ButtonVariant = "ghost";
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor toggleable = false;
    @property({ type: Boolean, reflect: true }) accessor toggled = false;

    constructor() {
        super();
        new ProxyEvents(this, {
            getSource: () => this.renderRoot.querySelector(K_BUTTON),
            before: { events: [KBeforeToggleEvent] },
            after: {
                events: [KAfterToggleEvent],
                beforeSend: (copy) => {
                    this.toggled = copy.detail.state === TOGGLE_STATES.on;
                },
            },
        });
    }

    protected override render() {
        return html`<k-button variant="${this.variant}" color=${this.color} aria-label=${this.label || this.icon} ?disabled=${this.disabled} ?toggleable=${this.toggleable} ?toggled=${this.toggled}>
            <k-icon name=${this.icon}></k-icon>
        </k-button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_ICON_BUTTON]: KIconButton;
    }
}
