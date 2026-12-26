import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { KAfterOnEvent } from "../../core/events/common.ts";
import { ProxyEvents } from "../../core/events/proxy.ts";
import { ON_OFF_AFTER_EVENTS, ON_OFF_BEFORE_EVENTS, ON_OFF_TRIGGER_EVENTS } from "../../core/on-off.ts";
import type { Align, Placement } from "../../core/placement/place.ts";
import { K_MENU } from "../menu/menu.tag.ts";
import "../button/button.ts";
import type { ButtonVariant } from "../button/button.spec.ts";
import "../menu/menu.ts";
import { styles } from "./menu-button.styles.ts";
import { K_MENU_BUTTON } from "./menu-button.tag.ts";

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
@customElement(K_MENU_BUTTON)
export class KMenuButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    /** The button's text. */
    @property() accessor label = "";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: ButtonVariant = "fill";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color = "text";
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor loading = false;
    @property({ type: Boolean, reflect: true }) accessor open = false;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor placement: Placement = "bottom";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor align: Align = "start";
    @property({ type: Boolean, reflect: true }) accessor noflip = false;

    constructor() {
        super();
        new ProxyEvents(this, {
            getSource: () => this.renderRoot.querySelector(K_MENU),
            trigger: { events: ON_OFF_TRIGGER_EVENTS },
            before: { events: ON_OFF_BEFORE_EVENTS },
            after: {
                events: ON_OFF_AFTER_EVENTS,
                beforeSend: (copy) => {
                    this.open = copy.type === KAfterOnEvent.type;
                },
            },
        });
    }

    protected override render() {
        return html`<k-menu
            toggle="click"
            ?open=${this.open}
            placement=${this.placement}
            align=${this.align}
            ?noflip=${this.noflip}
            ?data-k-passive=${this.isPassive}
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
        [K_MENU_BUTTON]: KMenuButton;
    }
}
