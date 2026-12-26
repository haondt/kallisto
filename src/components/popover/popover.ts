import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { ElementReference } from "../../core/dom/element-reference.ts";
import { OnOffStateController } from "../../core/on-off.ts";
import type { AnchorPoint } from "../../core/placement/measure.ts";
import { type Align, FITS, type Fit, OVERFLOWS, type Overflow, type Placement } from "../../core/placement/place.ts";
import { Positioner } from "../../core/placement/positioner.ts";
import { styles } from "./popover.styles.ts";
import { K_POPOVER } from "./popover.tag.ts";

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
@customElement(K_POPOVER)
export class KPopover extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** Which side of the anchor it sits on. `start` and `end` follow the text direction. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor placement: Placement = "bottom";
    /** The anchor's edge it lines up with. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor align: Align = "start";
    /** How it moves to stay inside the window and the anchor's scroll container, when there is room to. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor fit: Fit = FITS.none;
    /** `fit` along the x axis. */
    @property({ reflect: true, attribute: "fit:x", emptyMeansOmitted: true }) accessor fitX: Fit | null = null;
    /** `fit` along the y axis. */
    @property({ reflect: true, attribute: "fit:y", emptyMeansOmitted: true }) accessor fitY: Fit | null = null;
    /** `fit` for the window only. */
    @property({ reflect: true, attribute: "fit:window", emptyMeansOmitted: true }) accessor fitWindow: Fit | null =
        null;
    /** `fit` for the window only, along the x axis. */
    @property({ reflect: true, attribute: "fit:window:x", emptyMeansOmitted: true }) accessor fitWindowX: Fit | null =
        null;
    /** `fit` for the window only, along the y axis. */
    @property({ reflect: true, attribute: "fit:window:y", emptyMeansOmitted: true }) accessor fitWindowY: Fit | null =
        null;
    /** What happens to it when `fit` couldn't keep it inside the window and the anchor's scroll container. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor overflow: Overflow = OVERFLOWS.spill;
    /** `overflow` along the x axis. */
    @property({ reflect: true, attribute: "overflow:x", emptyMeansOmitted: true }) accessor overflowX: Overflow | null =
        null;
    /** `overflow` along the y axis. */
    @property({ reflect: true, attribute: "overflow:y", emptyMeansOmitted: true }) accessor overflowY: Overflow | null =
        null;
    /** Closes it when the window or one of the anchor's scroll containers scrolls. */
    @property({ type: Boolean, reflect: true }) accessor closeonscroll = false;
    /** Turns off the soft fade around the surface. */
    @property({ type: Boolean, reflect: true }) accessor nofade = false;
    /** The element it sits next to, or a selector for exactly one element. The element in its `anchor` slot takes its place. */
    @property() accessor anchor: ElementReference | null = null;
    /** A point in the window, in place of the anchor, for the popover to sit next to. */
    @property({ attribute: false }) accessor anchorpoint: AnchorPoint | null = null;

    #onOff = new OnOffStateController(this, {
        isOn: () => this.open,
        setOn: (isOn) => (this.open = isOn),
    });
    #anchorBinding = new AnchorBinding(this, { getAnchor: () => this.anchor });
    #isShowingSurface = false;
    #positioner = new Positioner(this, {
        getSurface: () => this.#surface,
        readSettings: () => this,
        reportScroll: () => this.#closeOnScrollHandler(),
    });

    get #anchorTarget() {
        return this.anchorpoint ?? this.#anchorBinding.element;
    }

    get #surface() {
        return this.renderRoot.querySelector<HTMLElement>(".surface")!;
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        this.#hideSurface();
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
        this.#onOff.turnOff("scroll");
    };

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
        [K_POPOVER]: KPopover;
    }
}
