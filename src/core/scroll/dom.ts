import { getFlatTreeParent } from "../dom.ts";
import type { Box } from "../math.ts";

const SCROLLING_OVERFLOW = /auto|scroll/;

// The element's scrolling ancestors, nearest first, including ones inside the shadow roots its slots are in.
export function* findScrollingAncestors(element: Element) {
    for (let node = getFlatTreeParent(element); node; node = getFlatTreeParent(node)) {
        const { overflowX, overflowY } = getComputedStyle(node);
        if (SCROLLING_OVERFLOW.test(overflowX + overflowY)) yield node;
    }
}

// Where a scrolling element shows its content, in viewport coordinates: inside its border and scrollbars.
export function getVisibleBoxOf(scroller: Element): Box {
    const outer = scroller.getBoundingClientRect();
    const left = outer.left + scroller.clientLeft;
    const top = outer.top + scroller.clientTop;
    return { left, top, right: left + scroller.clientWidth, bottom: top + scroller.clientHeight };
}
