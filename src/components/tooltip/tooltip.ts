import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { ElementReference } from "../../core/dom/element-reference.ts";
import { type KBeforeOffEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { parseDuration } from "../../core/humanize.ts";
import { OnOffStateController } from "../../core/on-off.ts";
import { type Align, FITS, OVERFLOWS, type Placement } from "../../core/placement/place.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import "../popover/popover.ts";
import { styles } from "./tooltip.styles.ts";
import { K_TOOLTIP } from "./tooltip.tag.ts";

/**
 * A label that shows when the mouse rests on, a touch lands on, or the keyboard focuses, its anchor. It hides when the
 * mouse leaves, or when a press lands anywhere else.
 *
 * @slot anchor - the element to watch and sit next to
 * @slot - the label, in place of `text`
 * @fires k:before:on - before the anchor, or a `k:trigger:on` or `k:trigger:toggle`, shows it; cancelable
 * @fires k:after:on - after it showed
 * @fires k:before:off - before the anchor, `Escape`, a press elsewhere, a scroll, or a `k:trigger:off` or `k:trigger:toggle` hides it; cancelable
 * @fires k:after:off - after it hid
 */
@customElement(K_TOOLTIP)
export class KTooltip extends KallistoElement {
    static override styles = styles;

    @property() accessor text = "";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor placement: Placement = "top";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor align: Align = "center";
    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** Shows straight away, instead of after `--k-tooltip-delay`. */
    @property({ type: Boolean, reflect: true }) accessor instant = false;
    /** Keeps the tooltip on its side of the anchor when its scroll container would cover it, instead of moving it to the opposite side. */
    @property({ type: Boolean, reflect: true }) accessor noflip = false;
    /** The element to watch and sit next to, or a selector for exactly one element. The element in its `anchor` slot takes its place. */
    @property() accessor anchor: ElementReference | null = null;

    #onOff = new OnOffStateController(this, {
        isOn: () => this.open,
        setOn: (isOn) => (this.open = isOn),
        beforeTurn: (requestedState) => {
            if (requestedState === TOGGLE_STATES.off) this.#cancelTurnOnTimer();
        },
    });
    #anchorBinding = new AnchorBinding(this, {
        getAnchor: () => this.anchor,
        getAnchorListeners: () => [
            { event: "mouseenter", handler: this.#turnOnAfterDelay },
            { event: "mouseleave", handler: () => this.#onOff.turnOff() },
            { event: "focusin", handler: this.#turnOnAfterDelay },
            { event: "focusout", handler: () => this.#onOff.turnOff() },
            { event: "keydown", handler: this.#turnOffOnEscape },
        ],
    });
    #turnOnTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open || this.#turnOnTimer !== undefined,
            () => this.#onOff.turnOff(),
            () => this.#anchorBinding.element,
        );
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        clearTimeout(this.#turnOnTimer);
        this.#turnOnTimer = undefined;
    }

    #turnOnAfterDelay = () => {
        if (this.#turnOnTimer !== undefined) return;
        const delay = this.instant ? 0 : parseDuration(getComputedStyle(this).getPropertyValue("--_tooltip-delay"));
        this.#turnOnTimer = setTimeout(() => {
            this.#cancelTurnOnTimer();
            this.#onOff.turnOn();
        }, delay ?? 0);
        this.requestUpdate();
    };

    // The outside press listener follows the timer, and only updates see it change.
    #cancelTurnOnTimer() {
        clearTimeout(this.#turnOnTimer);
        this.#turnOnTimer = undefined;
        this.requestUpdate();
    }

    #turnOffOnEscape = (e: Event) => {
        if ((e as KeyboardEvent).key === "Escape") this.#onOff.turnOff();
    };

    // The popover is passive, so it only asks to turn off, and the tooltip answers.
    #closeOnScrollHandler = this.createDirectEventConsumer((e: KBeforeOffEvent) =>
        this.#onOff.turnOff(e.detail.reason),
    );

    protected override render() {
        return html`<slot name="anchor"></slot
            ><k-popover
            .anchor=${this.#anchorBinding.element}
            ?open=${this.open}
            closeonscroll
            data-k-passive
            @k:before:off=${this.#closeOnScrollHandler}
            fit:y=${this.noflip ? FITS.none : FITS.flip}
            fit:window:x=${FITS.shift}
            overflow=${OVERFLOWS.spill}
            placement=${this.placement}
            align=${this.align}
            ><k-lite-frame padding="line" border="control"><slot @slotchange=${() => this.requestUpdate()}></slot
            >${this.hasDefaultSlotContent() ? nothing : this.text}</k-lite-frame></k-popover
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TOOLTIP]: KTooltip;
    }
}
