import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { EventRelay } from "../../core/events/relay.ts";
import { ON_OFF_TRIGGER_EVENTS } from "../../core/on-off.ts";
import type { Align, Placement } from "../../core/placement/place.ts";
import "../button/button.ts";
import type { ButtonVariant } from "../button/button.ts";
import "../menu/menu.ts";
import { styles } from "./menu-button.styles.ts";

/**
 * A `k-button` that opens a `k-menu` beside it when clicked.
 *
 * @slot label - the button's label, in place of `label`
 * @slot - the `k-menu-item`s, and `k-menu-hr`s between them
 * @fires k:before:on - before the menu opens; cancelable
 * @fires k:after:on - after the menu opened
 * @fires k:before:off - before the menu closes; cancelable
 * @fires k:after:off - after the menu closed itself
 */
@customElement("k-menu-button")
export class KMenuButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    /** The button's text. */
    @property() accessor label = "";
    @property({ reflect: true }) accessor variant: ButtonVariant = "fill";
    @property({ reflect: true }) accessor color: Color = "text";
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor loading = false;
    @property({ type: Boolean, reflect: true }) accessor open = false;
    @property({ reflect: true }) accessor placement: Placement = "bottom";
    @property({ reflect: true }) accessor align: Align = "start";
    @property({ type: Boolean, reflect: true }) accessor noflip = false;

    constructor() {
        super();
        new EventRelay(this, {
            getRecipient: () => this.renderRoot.querySelector("k-menu"),
            events: ON_OFF_TRIGGER_EVENTS,
        });
    }

    // Only the menu's own events: those of slotted content pass through here too.
    #followMenuOpen = this.createDirectEventHandler((e: Event) => {
        this.open = e.type === "k:after:on";
    });

    protected override render() {
        return html`<k-menu
            toggle="click"
            ?open=${this.open}
            placement=${this.placement}
            align=${this.align}
            ?noflip=${this.noflip}
            ?passive=${this.isPassive}
            @k:after:on=${this.#followMenuOpen}
            @k:after:off=${this.#followMenuOpen}
        >
            <k-button slot="anchor" variant=${this.variant} color=${this.color} ?disabled=${this.disabled} ?loading=${this.loading}
                >${this.label}<slot name="label"></slot
            ></k-button>
            <slot></slot>
        </k-menu>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-menu-button": KMenuButton;
    }
}
