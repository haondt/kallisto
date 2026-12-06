import type { Releasable } from "../releasable.ts";
import { getScrollbarWidthOf } from "./dom.ts";

interface Lock {
    holders: number;
    overflowX: string;
    overflowY: string;
    scrollbarGutter: string;
}

const locks = new WeakMap<HTMLElement, Lock>();

/**
 * Stops `target` from scrolling, until the returned handle is released. A scrollbar it had stays as empty room, so
 * nothing shifts. It is released when every caller has released it.
 */
export function lockScrolling(target: HTMLElement): Releasable {
    const lock = locks.get(target);
    if (lock) lock.holders++;
    else {
        const hadScrollbar = getScrollbarWidthOf(target) > 0;
        locks.set(target, {
            holders: 1,
            overflowX: target.style.overflowX,
            overflowY: target.style.overflowY,
            scrollbarGutter: target.style.scrollbarGutter,
        });
        if (hadScrollbar) target.style.scrollbarGutter = "stable";
        target.style.overflowX = "hidden";
        target.style.overflowY = "hidden";
    }
    return {
        release() {
            const held = locks.get(target)!;
            if (--held.holders > 0) return;
            locks.delete(target);
            target.style.overflowX = held.overflowX;
            target.style.overflowY = held.overflowY;
            target.style.scrollbarGutter = held.scrollbarGutter;
        },
    };
}
