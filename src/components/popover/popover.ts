import { html } from "lit";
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
import { EventListeners } from "../../core/listeners.ts";
import { boxesOverlap } from "../../core/math.ts";
import { LayoutObservers } from "../../core/observe.ts";
import {
    type Align,
    FITS,
    type Fit,
    OVERFLOWS,
    type Overflow,
    type Placement,
    place,
    resolveFit,
} from "../../core/placement.ts";
import { findScrollingAncestors, getVisibleBoxOf } from "../../core/scroll/dom.ts";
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

    #isShowingSurface = false;
    #boundAnchor: Element | null = null;
    #anchorMovementListeners = new EventListeners(this);
    #layoutObservers = new LayoutObservers(this);

    constructor() {
        super();
        this.addTriggerListener(KTriggerOnEvent.type, () => this.#turnOn());
        this.addTriggerListener(KTriggerOffEvent.type, () => this.#turnOff());
        this.addTriggerListener(KTriggerToggleEvent.type, () => (this.open ? this.#turnOff() : this.#turnOn()));
    }

    get #anchorElement() {
        return findAnchor(this);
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
            this.#bindRepositioningToAnchorMovement();
            // Open at page load, the ancestors aren't styled yet, so their scrolling can't be seen until the first frame.
            requestAnimationFrame(() => {
                if (!this.#isShowingSurface) return;
                this.#bindRepositioningToAnchorMovement();
                this.#positionSurface();
            });
        } else if (this.#anchorElement !== this.#boundAnchor) {
            this.#bindRepositioningToAnchorMovement();
        }
        this.#positionSurface();
    }

    // The anchor moves when the window resizes or scrolls, or when any of its scrolling ancestors does. A scroll event
    // doesn't cross a shadow root, so each ancestor is listened to itself. The layout can also shift it, or resize it or
    // the surface, with no event at all.
    #bindRepositioningToAnchorMovement() {
        this.#anchorMovementListeners.clear();
        this.#layoutObservers.clear();
        this.#anchorMovementListeners.add(window, "resize", this.#positionSurface);
        this.#anchorMovementListeners.add(window, "scroll", this.#closeOnScrollHandler, { passive: true });
        const anchor = this.#anchorElement;
        this.#boundAnchor = anchor;
        this.#layoutObservers.observeSize(this.#surface, this.#positionSurface);
        if (!anchor) return;
        this.#layoutObservers.observeSize(anchor, this.#positionSurface);
        this.#layoutObservers.observeMovement(anchor, this.#positionSurface);
        for (const ancestor of findScrollingAncestors(anchor)) {
            this.#anchorMovementListeners.add(ancestor, "scroll", this.#closeOnScrollHandler, { passive: true });
        }
    }

    #closeOnScrollHandler = () => {
        if (!this.closeonscroll) return this.#positionSurface();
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
        this.#anchorMovementListeners.clear();
        this.#layoutObservers.clear();
    }

    // The window, and what the nearest of the anchor's scrolling ancestors shows, if it has one.
    #getBoundsOf(scrollers: Element[]) {
        const scroller = scrollers[0];
        return {
            window: {
                left: 0,
                top: 0,
                right: document.documentElement.clientWidth,
                bottom: document.documentElement.clientHeight,
            },
            scroller: scroller ? getVisibleBoxOf(scroller) : null,
        };
    }

    #positionSurface = () => {
        const anchor = this.#anchorElement;
        const surface = this.#surface;
        if (!anchor) {
            surface.style.visibility = "hidden";
            return;
        }
        const style = getComputedStyle(surface);
        const anchorBox = anchor.getBoundingClientRect();
        const scrollers = [...findScrollingAncestors(anchor)];
        const spot = place(
            anchorBox,
            { width: surface.offsetWidth, height: surface.offsetHeight },
            this.#getBoundsOf(scrollers),
            {
                placement: this.placement,
                align: this.align,
                rtl: getComputedStyle(anchor).direction === "rtl",
                offset: Number.parseFloat(style.scrollMarginTop) || 0,
                reach: this.nofade ? 0 : Number.parseFloat(style.scrollMarginBottom) || 0,
                fit: resolveFit({
                    all: this.fit,
                    x: this.fitX,
                    y: this.fitY,
                    window: this.fitWindow,
                    windowX: this.fitWindowX,
                    windowY: this.fitWindowY,
                }),
                overflow: { x: this.overflowX ?? this.overflow, y: this.overflowY ?? this.overflow },
            },
        );
        surface.style.left = `${spot.left}px`;
        surface.style.top = `${spot.top}px`;
        const { top, right, bottom, left } = spot.reach;
        surface.style.clipPath = `inset(${-top}px ${-right}px ${-bottom}px ${-left}px)`;
        // Only the nearest scroller bounds the placement, but any of them can scroll the anchor out of view.
        const isAnchorClipped = scrollers.some((scroller) => !boxesOverlap(anchorBox, getVisibleBoxOf(scroller)));
        surface.style.visibility = spot.visible && !isAnchorClipped ? "" : "hidden";
    };

    protected override render() {
        return html`<slot name="anchor" @slotchange=${() => this.requestUpdate()}></slot
            ><div class="surface" part="surface" popover="manual"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-popover": KPopover;
    }
}
