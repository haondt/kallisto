import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { EventListeners } from "../../core/listeners.ts";
import { type Align, OVERFLOWS, type Overflow, type Placement, place } from "../../core/placement.ts";
import { styles } from "./popover.styles.ts";

const SCROLLING_OVERFLOW = /auto|scroll/;

/**
 * A floating surface next to an anchor, drawn above everything else so no ancestor clips it. It only shows while
 * `open`; what opens it is up to the owner. It is hidden while the anchor is scrolled out of the anchor's scroll container. `k-tooltip` and `k-menu` are built on it.
 *
 * @slot - the content
 * @csspart surface - the floating surface
 */
@customElement("k-popover")
export class KPopover extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** Which side of the anchor it sits on. `start` and `end` follow the text direction. */
    @property({ reflect: true }) accessor placement: Placement = "bottom";
    /** The anchor's edge it lines up with. */
    @property({ reflect: true }) accessor align: Align = "start";
    /**
     * What happens when the anchor's scroll container would cover part of it. `clamp` keeps it inside the container,
     * `clip` lets the container cut it off, `flip` is `clip` after moving it to the opposite `placement` if it fits
     * there, `visible` lets it go over the container, and `flip-visible` flips like `flip` if it fits and is `visible` otherwise.
     */
    @property({ reflect: true }) accessor overflow: Overflow = OVERFLOWS.clamp;
    /** Turns off the soft fade around the surface. */
    @property({ type: Boolean, reflect: true }) accessor nofade = false;
    /** The element it sits next to. Set it in script, or it uses the element it is inside. */
    @property({ attribute: false }) accessor anchor: Element | null = null;

    #shown = false;
    #whileOpen = new EventListeners(this);

    get #surface() {
        return this.renderRoot.querySelector<HTMLElement>(".surface")!;
    }

    override disconnectedCallback() {
        this.#hide();
        super.disconnectedCallback();
    }

    protected override updated() {
        if (this.open) this.#show();
        else this.#hide();
    }

    #show() {
        if (!this.#shown) {
            this.#surface.showPopover();
            this.#shown = true;
            this.#whileOpen.add(window, "resize", this.#positionSurface);
            this.#whileOpen.add(window, "scroll", this.#positionSurface, { capture: true, passive: true });
        }
        this.#positionSurface();
    }

    #hide() {
        if (!this.#shown) return;
        this.#surface.hidePopover();
        this.#shown = false;
        this.#whileOpen.clear();
    }

    // The window, narrowed to the anchor's nearest scrolling ancestor, which may be across a shadow root.
    #boundsOf(anchor: Element) {
        const bounds = {
            left: 0,
            top: 0,
            right: document.documentElement.clientWidth,
            bottom: document.documentElement.clientHeight,
        };
        for (let node: Element | null = anchor.parentElement ?? null; node; ) {
            const { overflowX, overflowY } = getComputedStyle(node);
            if (SCROLLING_OVERFLOW.test(overflowX + overflowY)) {
                const box = node.getBoundingClientRect();
                return {
                    left: Math.max(bounds.left, box.left),
                    top: Math.max(bounds.top, box.top),
                    right: Math.min(bounds.right, box.right),
                    bottom: Math.min(bounds.bottom, box.bottom),
                };
            }
            node = node.parentElement ?? (node.getRootNode() as ShadowRoot).host ?? null;
        }
        return bounds;
    }

    #positionSurface = () => {
        const anchor = this.anchor ?? this.parentElement;
        if (!anchor) return;
        const surface = this.#surface;
        const style = getComputedStyle(surface);
        const spot = place(
            anchor.getBoundingClientRect(),
            { width: surface.offsetWidth, height: surface.offsetHeight },
            this.#boundsOf(anchor),
            {
                placement: this.placement,
                align: this.align,
                rtl: getComputedStyle(anchor).direction === "rtl",
                offset: Number.parseFloat(style.scrollMarginTop) || 0,
                reach: this.nofade ? 0 : Number.parseFloat(style.scrollMarginBottom) || 0,
                overflow: this.overflow,
            },
        );
        surface.style.left = `${spot.left}px`;
        surface.style.top = `${spot.top}px`;
        const { top, right, bottom, left } = spot.reach;
        surface.style.clipPath = `inset(${-top}px ${-right}px ${-bottom}px ${-left}px)`;
        surface.style.visibility = spot.visible ? "" : "hidden";
    };

    protected override render() {
        return html`<div class="surface" part="surface" popover="manual"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-popover": KPopover;
    }
}
