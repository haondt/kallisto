import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { KAfterStatusEvent, KBeforeStatusEvent, KTriggerStatusEvent } from "../../core/events/common.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { ElementObservers } from "../../core/observe.ts";
import type { Align, Placement } from "../../core/placement/place.ts";
import { STATUS_SLOTS, STATUS_STATES, STATUS_TEMPLATES, type StatusState } from "../../core/status.ts";
import "../icon/icon.ts";
import "../spinner/spinner.ts";
import "../tooltip/tooltip.ts";
import { styles } from "./status.styles.ts";
import { K_STATUS } from "./status.tag.ts";

const LOADING_COLOR = "text-weak";

/**
 * A symbol that says what state something is in, with a message in a tooltip. It shows nothing while its state is
 * empty. A `k:trigger:status` event sent to it sets its state, color and message, through `k:before:status` and `k:after:status`.
 *
 * @slot state - the symbol, in place of the `state` attribute's
 * @slot message - the tooltip's content, in place of `message`
 */
@customElement(K_STATUS)
export class KStatus extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor state: StatusState = "";
    /** A color name, in place of the state's color. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color | null = null;
    @property({ reflect: true }) accessor message = "";
    @property({ reflect: true, attribute: "message:placement", emptyMeansOmitted: true })
    accessor messagePlacement: Placement = "top";
    @property({ reflect: true, attribute: "message:align", emptyMeansOmitted: true }) accessor messageAlign: Align =
        "center";

    constructor() {
        super();
        new LanguageController(this);
        new ElementObservers(this).observeHostMutations({ childList: true });
        this.addDirectEventListener(KTriggerStatusEvent.type, this.#applyRequestedStatus);
    }

    #applyRequestedStatus = (e: KTriggerStatusEvent) => {
        const { state, color, message } = e.detail;
        if (!this.shouldProceed(new KBeforeStatusEvent(this, { state, color, message }))) return;
        if (state != null) this.state = state;
        if (color != null) this.color = color || null;
        if (typeof message === "string") this.message = message;
        this.dispatchEvent(
            new KAfterStatusEvent(this, { state: this.state, color: this.color, message: this.message }),
        );
    };

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        const color = this.color ?? this.#stateColor;
        this.style.setProperty("--_status-color", color ? `var(--k-color-${color})` : "currentColor");
    }

    get #stateColor() {
        if (!this.state) return null;
        return this.state === STATUS_STATES.loading ? LOADING_COLOR : STATUS_TEMPLATES[this.state].color;
    }

    #renderSymbol() {
        if (this.hasSlotted(STATUS_SLOTS.state)) {
            return html`<span class="symbol"><slot name=${STATUS_SLOTS.state}></slot></span>`;
        }
        if (!this.state) return nothing;
        if (this.state === STATUS_STATES.loading) {
            return html`<span class="symbol"><k-spinner aria-hidden="true"></k-spinner></span>`;
        }
        const template = STATUS_TEMPLATES[this.state];
        return html`<span class="symbol" role="img" aria-label=${template.label()}
            ><k-icon name=${template.icon}></k-icon
        ></span>`;
    }

    protected override render() {
        const symbol = this.#renderSymbol();
        if (symbol === nothing) return nothing;
        if (!this.message && !this.hasSlotted(STATUS_SLOTS.message)) return symbol;
        return html`<k-tooltip instant noflip placement=${this.messagePlacement} align=${this.messageAlign}
            ><span slot="anchor" class="anchor">${symbol}</span
            ><slot name=${STATUS_SLOTS.message}>${this.message}</slot></k-tooltip
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_STATUS]: KStatus;
    }
}
