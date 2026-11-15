import type { Box } from "../math.ts";
import { findScrollingAncestors, getVisibleBoxOf } from "../scroll/dom.ts";

/** A spot in the window, in viewport coordinates, that a surface sits next to in place of an element. */
export type AnchorPoint = { x: number; y: number };

export function isAnchorPoint(anchor: Element | AnchorPoint | null): anchor is AnchorPoint {
    return anchor !== null && !(anchor instanceof Element);
}

/** Everything the layout says about a surface and its anchor at one moment, in viewport coordinates. */
export type Measurement = {
    anchor: Box;
    surface: { width: number; height: number };
    window: Box;
    /** The anchor's scrolling ancestors, nearest first, and what each shows. */
    scrollers: { element: Element; visible: Box }[];
    rtl: boolean;
    /** The gap between the anchor and the surface. */
    offset: number;
    /** How far the surface's shadow reaches past each edge. */
    reach: number;
};

/**
 * Reads a `Measurement` from the layout. The scrolling ancestors of a point are those of `host`, which also gives it
 * its text direction.
 */
export type Measure = (anchor: Element | AnchorPoint, surface: HTMLElement, host: Element) => Measurement;

export const measureInDom: Measure = (anchor, surface, host) => {
    const origin = anchor instanceof Element ? anchor : host;
    const style = getComputedStyle(surface);
    return {
        anchor:
            anchor instanceof Element
                ? anchor.getBoundingClientRect()
                : { left: anchor.x, top: anchor.y, right: anchor.x, bottom: anchor.y },
        surface: { width: surface.offsetWidth, height: surface.offsetHeight },
        window: {
            left: 0,
            top: 0,
            right: document.documentElement.clientWidth,
            bottom: document.documentElement.clientHeight,
        },
        scrollers: [...findScrollingAncestors(origin)].map((element) => ({
            element,
            visible: getVisibleBoxOf(element),
        })),
        rtl: getComputedStyle(origin).direction === "rtl",
        // The popover's styles carry its offset and the shadow's reach, resolved to pixels, in scroll margins.
        offset: Number.parseFloat(style.scrollMarginTop) || 0,
        reach: Number.parseFloat(style.scrollMarginBottom) || 0,
    };
};
