import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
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
import type { AnchorPoint } from "../../core/placement/measure.ts";
import { type Align, FITS, type Fit, OVERFLOWS, type Overflow, type Placement } from "../../core/placement/place.ts";
import { Positioner } from "../../core/placement/positioner.ts";
import { styles } from "./popover.styles.ts";

/**
 * A floating surface next to an anchor, drawn above everything else so no ancestor clips it. It only shows while
 * `open`; what opens it is up to the owner.
 *
 * @slot anchor - the element it sits next to
 * @slot - the content
 * @csspart surface - the floating surface
 * @fires k:before:on - before a `k:trigger:on` or `k:trigger:toggle` opens it; cancelable
 * @fires k:after:on - after a trigger opened it
 * @fires k:before:off - before a scroll, with `closeonscroll`, or a `k:trigger:off` or `k:trigger:toggle` closes it; cancelable
 * @fires k:after:off - after a scroll or a trigger closed it
 */
@customElement("k-popover")
export class KPopover extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** Which side of the anchor it sits on. `start` and `end` follow the text direction. */
    @property({ reflect: true }) accessor placement: Placement = "bottom";
    /** The anchor's edge it lines up with. */
    @property({ reflect: true }) accessor align: Align = "start";
    /** How it moves to stay inside the window and the anchor's scroll container, when there is room to. */
    @property({ reflect: true }) accessor fit: Fit = FITS.none;
    /** `fit` along the x axis. */
    @property({ reflect: true, attribute: "fit:x" }) accessor fitX: Fit | null = null;
    /** `fit` along the y axis. */
    @property({ reflect: true, attribute: "fit:y" }) accessor fitY: Fit | null = null;
    /** `fit` for the window only. */
    @property({ reflect: true, attribute: "fit:window" }) accessor fitWindow: Fit | null = null;
    /** `fit` for the window only, along the x axis. */
    @property({ reflect: true, attribute: "fit:window:x" }) accessor fitWindowX: Fit | null = null;
    /** `fit` for the window only, along the y axis. */
    @property({ reflect: true, attribute: "fit:window:y" }) accessor fitWindowY: Fit | null = null;
    /** What happens to it when `fit` couldn't keep it inside the window and the anchor's scroll container. */
    @property({ reflect: true }) accessor overflow: Overflow = OVERFLOWS.spill;
    /** `overflow` along the x axis. */
    @property({ reflect: true, attribute: "overflow:x" }) accessor overflowX: Overflow | null = null;
    /** `overflow` along the y axis. */
    @property({ reflect: true, attribute: "overflow:y" }) accessor overflowY: Overflow | null = null;
    /** Closes it when the window or one of the anchor's scroll containers scrolls. */
    @property({ type: Boolean, reflect: true }) accessor closeonscroll = false;
    /** Turns off the soft fade around the surface. */
    @property({ type: Boolean, reflect: true }) accessor nofade = false;
    /** The element it sits next to, or a selector for exactly one element. Without one, it sits next to the element in its `anchor` slot. */
    @property() accessor anchor: Element | string | null = null;
    /** A point in the window, in place of the anchor, for the popover to sit next to. */
    @property({ attribute: false }) accessor anchorpoint: AnchorPoint | null = null;

    #anchorBinding = new AnchorBinding(this);
    #isShowingSurface = false;
    #positioner = new Positioner(this, {
        getSurface: () => this.#surface,
        readSettings: () => this,
        reportScroll: () => this.#closeOnScrollHandler(),
    });

    constructor() {
        super();
        this.addTriggerListener(KTriggerOnEvent.type, () => this.#turnOn());
        this.addTriggerListener(KTriggerOffEvent.type, () => this.#turnOff());
        this.addTriggerListener(KTriggerToggleEvent.type, () => (this.open ? this.#turnOff() : this.#turnOn()));
    }

    get #anchorTarget() {
        return this.anchorpoint ?? this.#anchorBinding.element;
    }

    get #surface() {
        return this.renderRoot.querySelector<HTMLElement>(".surface")!;
    }

    override disconnectedCallback() {
        this.#hideSurface();
        super.disconnectedCallback();
    }

    protected override updated() {
        if (this.open) this.#showSurface();
        else this.#hideSurface();
    }

    #showSurface() {
        if (!this.#isShowingSurface) {
            this.#surface.showPopover();
            this.#isShowingSurface = true;
        }
        this.#positioner.track(this.#anchorTarget);
    }

    #closeOnScrollHandler = () => {
        if (!this.closeonscroll) return this.#positioner.update();
        this.#turnOff("scroll");
    };

    #turnOn() {
        if (this.open || !this.shouldProceed(new KBeforeOnEvent(this))) return;
        this.open = true;
        this.dispatchEvent(new KAfterOnEvent(this));
    }

    #turnOff(reason: string | null = null) {
        if (!this.open || !this.shouldProceed(new KBeforeOffEvent(this, reason))) return;
        this.open = false;
        this.dispatchEvent(new KAfterOffEvent(this, reason));
    }

    #hideSurface() {
        if (!this.#isShowingSurface) return;
        this.#surface.hidePopover();
        this.#isShowingSurface = false;
        this.#positioner.stop();
    }

    protected override render() {
        return html`<slot name="anchor"></slot
            ><div class="surface" part="surface" popover="manual"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-popover": KPopover;
    }
}
