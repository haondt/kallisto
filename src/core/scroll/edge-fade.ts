import { css, type ReactiveController, type ReactiveControllerHost, unsafeCSS } from "lit";
import { EventListeners } from "../listeners.ts";
import { getScrollbarWidthOf } from "./dom.ts";

/** The attribute `EdgeFade` sets on the scroller while either edge fades. */
export const FADING_ATTRIBUTE = "data-k-fading";

export type FadeAxis = "x" | "y";

interface FadeEdges {
    scrollbarX: string;
    scrollbarY: string;
    scrollbarSide: string;
    to: string;
    start: boolean;
    end: boolean;
}

/**
 * Fades `selector` out at an edge that has more to scroll to. Use it with `EdgeFade`, which sets `--_fade-start` and
 * `--_fade-end` (0 or 1) and the scrollbar sizes on the scroller and `FADING_ATTRIBUTE` while either edge fades, so the mask only exists then.
 * The selector should match the scroller while it has `FADING_ATTRIBUTE`, e.g. `main[data-k-fading]`.
 * A mask would fade the scrollbar too, so a second layer keeps the scrollbar's strip opaque. `EdgeFade` measures its
 * size (`--_fade-scrollbar-x` for a vertical scrollbar, `--_fade-scrollbar-y` for a horizontal one) and, for a vertical
 * one, which side it is on. A scrollbar that overlays the content has no width to measure, so it gets
 * `--k-fade-overlay-scrollbar-width`. In right-to-left text the horizontal fade runs the other way (`--_fade-to`).
 */
export function fade(selector: string, axis: FadeAxis = "y") {
    const vertical = axis === "y";
    const gradient = `linear-gradient(var(--_fade-to, ${vertical ? "to bottom" : "to right"}), transparent 0, #000 calc(var(--k-fade-size) * var(--_fade-start, 0)), #000 calc(100% - var(--k-fade-size) * var(--_fade-end, 0)), transparent 100%)`;
    const scrollbar = "linear-gradient(#000, #000)";
    const mask = unsafeCSS(`${scrollbar}, ${gradient}`);
    const size = unsafeCSS(
        vertical ? "var(--_fade-scrollbar-x, 0px) 100%, 100% 100%" : "100% var(--_fade-scrollbar-y, 0px), 100% 100%",
    );
    const position = unsafeCSS(vertical ? "var(--_fade-scrollbar-side, right) top, 0 0" : "left bottom, 0 0");
    return css`
        ${unsafeCSS(selector)} {
            -webkit-mask-image: ${mask};
            mask-image: ${mask};
            -webkit-mask-size: ${size};
            mask-size: ${size};
            -webkit-mask-position: ${position};
            mask-position: ${position};
            -webkit-mask-repeat: no-repeat;
            mask-repeat: no-repeat;
        }
    `;
}

/**
 * Tells `fade` which edges of the scroller have more to scroll to, as it scrolls and as its content changes.
 *
 * The updates of every `EdgeFade` run together in the next animation frame, every measurement before any change.
 * Measuring reads the layout, and the browser has to recalculate style for a read that comes after a change, so a
 * measurement and a change per fade would recalculate it once for each.
 */
export class EdgeFade implements ReactiveController {
    #host: ReactiveControllerHost & HTMLElement;
    #scroller: () => HTMLElement | null;
    #axis: FadeAxis;
    #enabled: () => boolean;
    #element: HTMLElement | null = null;
    #listeners: EventListeners;
    #resize = new ResizeObserver(() => this.scheduleUpdate());

    static #pending = new Set<EdgeFade>();
    static #frame = 0;
    static #updatePending = () => {
        EdgeFade.#frame = 0;
        const fades = [...EdgeFade.#pending];
        EdgeFade.#pending.clear();
        const measured = fades.map((fade) => [fade, fade.#measure()] as const);
        for (const [fade, edges] of measured) if (edges) fade.#apply(edges);
    };

    constructor(
        host: ReactiveControllerHost & HTMLElement,
        scroller: () => HTMLElement | null,
        axis: FadeAxis,
        enabled: () => boolean = () => true,
    ) {
        this.#host = host;
        this.#listeners = new EventListeners(host);
        this.#scroller = scroller;
        this.#axis = axis;
        this.#enabled = enabled;
        host.addController(this);
    }

    hostUpdated() {
        const element = this.#enabled() ? this.#scroller() : null;
        if (element !== this.#element) {
            this.#detach();
            this.#element = element;
            if (element) {
                this.#listeners.add(element, "scroll", () => this.scheduleUpdate(), { passive: true });
                const root = this.#host.shadowRoot;
                if (root) this.#listeners.add(root, "slotchange", () => this.#observe(), { passive: true });
            }
        }
        this.#observe();
        this.scheduleUpdate();
    }

    hostDisconnected() {
        this.#detach();
    }

    // The scroller and what's in it, including slotted content, which isn't its child.
    #observe() {
        if (!this.#element) return;
        this.#resize.disconnect();
        const observed = new Set<Element>([this.#element, ...this.#element.children, ...this.#host.children]);
        for (const slot of this.#host.shadowRoot?.querySelectorAll("slot") ?? [])
            for (const assigned of slot.assignedElements({ flatten: true })) observed.add(assigned);
        for (const element of observed) this.#resize.observe(element);
    }

    /** Updates this fade, with every other that is waiting, in the next animation frame. */
    scheduleUpdate() {
        EdgeFade.#pending.add(this);
        EdgeFade.#frame ||= requestAnimationFrame(EdgeFade.#updatePending);
    }

    // Only reads the layout
    #measure(): FadeEdges | null {
        const element = this.#element;
        if (!element?.isConnected) return null;
        const style = getComputedStyle(element);
        const vertical = this.#axis === "y";
        const rtl = style.direction === "rtl";
        const position = vertical ? element.scrollTop : Math.abs(element.scrollLeft);
        const visible = vertical ? element.clientHeight : element.clientWidth;
        const total = vertical ? element.scrollHeight : element.scrollWidth;
        const start = position > 1;
        const end = position + visible < total - 1;

        // A scrollbar takes the space between the border and the padding. One that overlays the content takes none.
        const borderY =
            (Number.parseFloat(style.borderTopWidth) || 0) + (Number.parseFloat(style.borderBottomWidth) || 0);
        const overlay = "var(--k-fade-overlay-scrollbar-width)";
        const shown = style.scrollbarWidth !== "none";
        const width = getScrollbarWidthOf(element);
        const height = Math.max(0, element.offsetHeight - element.clientHeight - borderY);
        return {
            scrollbarX: width ? `${width}px` : vertical && shown && (start || end) ? overlay : "0px",
            scrollbarY: height ? `${height}px` : !vertical && shown && (start || end) ? overlay : "0px",
            scrollbarSide: rtl ? "left" : "right",
            to: vertical ? "to bottom" : rtl ? "to left" : "to right",
            start,
            end,
        };
    }

    // Only changes the scroller
    #apply(edges: FadeEdges) {
        const element = this.#element;
        if (!element) return;
        const target = element.style;
        target.setProperty("--_fade-scrollbar-x", edges.scrollbarX);
        target.setProperty("--_fade-scrollbar-y", edges.scrollbarY);
        target.setProperty("--_fade-scrollbar-side", edges.scrollbarSide);
        target.setProperty("--_fade-to", edges.to);
        target.setProperty("--_fade-start", edges.start ? "1" : "0");
        target.setProperty("--_fade-end", edges.end ? "1" : "0");
        element.toggleAttribute(FADING_ATTRIBUTE, edges.start || edges.end);
    }

    #detach() {
        EdgeFade.#pending.delete(this);
        this.#listeners.clear();
        this.#resize.disconnect();
        const element = this.#element;
        if (element) {
            for (const name of ["scrollbar-x", "scrollbar-y", "scrollbar-side", "to", "start", "end"])
                element.style.removeProperty(`--_fade-${name}`);
            element.removeAttribute(FADING_ATTRIBUTE);
        }
        this.#element = null;
    }
}
