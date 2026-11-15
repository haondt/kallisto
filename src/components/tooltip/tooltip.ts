import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { findAnchor } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import {
    KAfterOffEvent,
    KAfterOnEvent,
    KBeforeOffEvent,
    KBeforeOnEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
} from "../../core/events/common.ts";
import { parseDuration } from "../../core/humanize.ts";
import { EventListeners } from "../../core/listeners.ts";
import { type Align, FITS, OVERFLOWS, type Placement } from "../../core/placement/place.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import "../frame/frame.ts";
import "../popover/popover.ts";
import { styles } from "./tooltip.styles.ts";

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
@customElement("k-tooltip")
export class KTooltip extends KallistoElement {
    static override styles = styles;

    @property() accessor text = "";
    @property({ reflect: true }) accessor placement: Placement = "top";
    @property({ reflect: true }) accessor align: Align = "center";
    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** Shows straight away, instead of after `--k-tooltip-delay`. */
    @property({ type: Boolean, reflect: true }) accessor instant = false;
    /** Keeps the tooltip on its side of the anchor when its scroll container would cover it, instead of moving it to the opposite side. */
    @property({ type: Boolean, reflect: true }) accessor noflip = false;
    /** The element to watch and sit next to, or a selector for exactly one element. Without one, it uses the element in its `anchor` slot. */
    @property() accessor anchor: Element | string | null = null;

    #boundAnchor: Element | null = null;
    #anchorListeners = new EventListeners(this);
    #turnOnTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open || this.#turnOnTimer !== undefined,
            () => this.#turnOff(),
            () => findAnchor(this),
        );
        this.addTriggerListener(KTriggerOnEvent.type, () => this.#turnOn());
        this.addTriggerListener(KTriggerOffEvent.type, () => this.#turnOff());
        this.addTriggerListener(KTriggerToggleEvent.type, () => (this.open ? this.#turnOff() : this.#turnOn()));
    }

    override disconnectedCallback() {
        this.#stopListeningToAnchor();
        super.disconnectedCallback();
    }

    // The anchor can be replaced by a swap that doesn't touch this element.
    override swapCompletedCallback() {
        super.swapCompletedCallback();
        this.requestUpdate();
    }

    protected override updated() {
        const anchor = findAnchor(this);
        if (anchor !== this.#boundAnchor) this.#bindToAnchor(anchor);
    }

    #bindToAnchor(target: Element | null) {
        this.#stopListeningToAnchor();
        this.#boundAnchor = target;
        if (!target) return;
        this.#anchorListeners.add(target, "mouseenter", this.#turnOnAfterDelay);
        this.#anchorListeners.add(target, "mouseleave", () => this.#turnOff());
        this.#anchorListeners.add(target, "focusin", this.#turnOnAfterDelay);
        this.#anchorListeners.add(target, "focusout", () => this.#turnOff());
        this.#anchorListeners.add(target, "keydown", this.#turnOffOnEscape);
    }

    #stopListeningToAnchor() {
        this.#anchorListeners.clear();
        this.#boundAnchor = null;
        clearTimeout(this.#turnOnTimer);
        this.#turnOnTimer = undefined;
    }

    #turnOnAfterDelay = () => {
        if (this.#turnOnTimer !== undefined) return;
        const delay = this.instant ? 0 : parseDuration(getComputedStyle(this).getPropertyValue("--_tooltip-delay"));
        this.#turnOnTimer = setTimeout(() => {
            this.#cancelTurnOnTimer();
            this.#turnOn();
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
        if ((e as KeyboardEvent).key === "Escape") this.#turnOff();
    };

    // The popover is passive, so it only asks to turn off, and the tooltip answers. Stopped here so listeners see the
    // tooltip's own event and not the popover's. An event from something slotted into the popover passes through here
    // too, and isn't this tooltip's to act on.
    #closeOnScrollHandler = (e: KBeforeOffEvent) => {
        if (e.target !== e.currentTarget) return;
        e.stopPropagation();
        this.#turnOff(e.detail.reason);
    };

    #turnOn() {
        if (this.open || !this.shouldProceed(new KBeforeOnEvent(this))) return;
        this.open = true;
        this.dispatchEvent(new KAfterOnEvent(this));
    }

    #turnOff(reason: string | null = null) {
        this.#cancelTurnOnTimer();
        if (!this.open || !this.shouldProceed(new KBeforeOffEvent(this, reason))) return;
        this.open = false;
        this.dispatchEvent(new KAfterOffEvent(this, reason));
    }

    protected override render() {
        return html`<slot name="anchor" @slotchange=${() => this.requestUpdate()}></slot
            ><k-popover
            .anchor=${findAnchor(this)}
            ?open=${this.open}
            closeonscroll
            passive
            @k:before:off=${this.#closeOnScrollHandler}
            fit:y=${this.noflip ? FITS.none : FITS.flip}
            fit:window:x=${FITS.shift}
            overflow=${OVERFLOWS.spill}
            placement=${this.placement}
            align=${this.align}
            ><k-frame padding="line" border="control"><slot @slotchange=${() => this.requestUpdate()}></slot
            >${this.hasDefaultSlotContent() ? nothing : this.text}</k-frame></k-popover
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-tooltip": KTooltip;
    }
}
