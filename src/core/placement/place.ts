import { type Box, boxesOverlap, clampSpan, intersectBoxes } from "../math.ts";

export const PLACEMENTS = { top: "top", bottom: "bottom", start: "start", end: "end" } as const;
export type Placement = (typeof PLACEMENTS)[keyof typeof PLACEMENTS];
export const ALIGNS = { start: "start", center: "center", end: "end" } as const;
export type Align = (typeof ALIGNS)[keyof typeof ALIGNS];
/** How a surface moves to stay inside the bounds, when there is room to. */
export const FITS = {
    /** Stays where it falls. */
    none: "none",
    /** Slides along the anchor's edge. */
    shift: "shift",
    /** Moves to the opposite placement, or along the anchor's edge to the opposite alignment, if that fits. */
    flip: "flip",
} as const;
export type Fit = (typeof FITS)[keyof typeof FITS];
/** What a surface does when a fit couldn't keep it inside the bounds. */
export const OVERFLOWS = {
    /** Is cut off by the bounds. */
    clip: "clip",
    /** Goes over the bounds. */
    spill: "spill",
    /** Is pushed inside the bounds, which can cover the anchor. */
    cover: "cover",
} as const;
export type Overflow = (typeof OVERFLOWS)[keyof typeof OVERFLOWS];
export type Axis = "x" | "y";
/** The fits for the window and for the anchor's nearest scroll container, on each axis. */
export type ResolvedFit = { window: Record<Axis, Fit>; scroller: Record<Axis, Fit> };
export type Bounds = { window: Box; scroller: Box | null };
const OPPOSITE_PLACEMENTS = { top: "bottom", bottom: "top", start: "end", end: "start" } as const;
const OPPOSITE_ALIGNS = { start: "end", end: "start" } as const;
/** The physical edge of the surface that faces the anchor. */
export const SIDES = { top: "top", right: "right", bottom: "bottom", left: "left" } as const;
export type Side = (typeof SIDES)[keyof typeof SIDES];

/**
 * Where a surface goes next to an anchor, in viewport coordinates, kept `offset` inside the bounds.
 *
 *   placement "bottom", align "start"        placement "end", align "start"
 *
 *   ┌────────┐                               ┌────────┐ offset ┌─────────┐
 *   │ anchor │                               │ anchor │◄──────►│ surface │
 *   └────────┘                               └────────┘        └─────────┘
 *   ▲ offset
 *   ▼
 *   ┌─────────┐
 *   │ surface │
 *   └─────────┘
 *
 * `placement` is the side of the anchor it sits on and `align` the edge it lines up with; `start` and `end`
 * follow the text direction. `offset` is the gap between them. The axis of `placement` is the main axis, and the other
 * one runs along the anchor's edge.
 *
 * `fit` says, for the window and for the anchor's scroll container on each axis, how the surface moves to stay inside
 * that box when there is room. "flip" on the main axis moves it to the opposite placement, and along the anchor's edge
 * to the opposite `align` ("start" and "end" swap), when the opposite one fits. "shift" slides it along the anchor's
 * edge and does nothing on the main axis, because moving it there would cover the anchor. Where a fit applies to both
 * boxes, the surface has to fit inside both.
 *
 * `overflow` says, for each axis, what happens to a surface the fits couldn't keep inside the window and the scroll
 * container together. "cover" pushes it back inside, and it can end up covering the anchor:
 *
 *   ─ ─ bounds.top ─ ─ ─ ─ ─
 *   ┌─────────┐
 *   │ surface │
 *   └─────────┘
 *   │ anchor  │
 *   └─────────┘
 *
 * "clip" leaves it where it falls and cuts off what the bounds cover, which a negative `reach` expresses. "spill"
 * leaves it where it falls and lets it go over the bounds.
 *
 * The surface casts a shadow that reaches `reach` past each edge. It is cut at the edges of the bounds, and on the edge
 * facing the anchor it reaches only `offset` so it doesn't cover the anchor. As the gap closes it grows to `reach`, and
 * it is `reach` once the surface covers the anchor. An anchor with no area has nothing to cover, so the shadow reaches
 * `reach` on that edge too. `reach` in the result is how far the shadow may extend past each side.
 * `visible` is false when the anchor is entirely outside the bounds.
 */
export function place(
    anchor: Box,
    surface: { width: number; height: number },
    bounds: Bounds,
    {
        placement,
        align,
        rtl,
        offset,
        reach,
        fit,
        overflow,
    }: {
        placement: Placement;
        align: Align;
        rtl: boolean;
        offset: number;
        reach: number;
        fit: ResolvedFit;
        overflow: Record<Axis, Overflow>;
    },
) {
    const width = anchor.right - anchor.left;
    const height = anchor.bottom - anchor.top;
    const sharedBounds = bounds.scroller ? intersectBoxes([bounds.window, bounds.scroller])! : bounds.window;
    const mainAxis: Axis = placement === "top" || placement === "bottom" ? "y" : "x";
    const alongAxis: Axis = mainAxis === "y" ? "x" : "y";
    // What the surface has to fit inside on an axis for a fit, or null when no box asks for it.
    function findBoxForFit(axis: Axis, wanted: Fit) {
        const boxes: Box[] = [];
        if (fit.window[axis] === wanted) boxes.push(bounds.window);
        if (bounds.scroller && fit.scroller[axis] === wanted) boxes.push(bounds.scroller);
        return intersectBoxes(boxes);
    }
    // Start and end edges, as left and right.
    const [startX, endX] = rtl
        ? [anchor.right - surface.width, anchor.left]
        : [anchor.left, anchor.right - surface.width];
    function alongX(candidate: Align) {
        return candidate === "start" ? startX : candidate === "end" ? endX : anchor.left + (width - surface.width) / 2;
    }
    function alongY(candidate: Align) {
        return candidate === "start"
            ? anchor.top
            : candidate === "end"
              ? anchor.bottom - surface.height
              : anchor.top + (height - surface.height) / 2;
    }

    function findSpotOn(candidate: Placement, candidateAlign: Align = align) {
        let left = alongX(candidateAlign);
        let top = alongY(candidateAlign);
        let side: Side;
        if (candidate === "top" || candidate === "bottom") {
            top = candidate === "top" ? anchor.top - surface.height - offset : anchor.bottom + offset;
            side = candidate === "top" ? "bottom" : "top";
        } else {
            const right = (candidate === "end") !== rtl;
            left = right ? anchor.right + offset : anchor.left - surface.width - offset;
            side = right ? "left" : "right";
        }
        return { left, top, side, placement: candidate, align: candidateAlign };
    }
    function isCoveredOnFarEdge({ left, top, side }: ReturnType<typeof findSpotOn>, box: Box) {
        return {
            top: top + surface.height > box.bottom,
            bottom: top < box.top,
            left: left + surface.width > box.right,
            right: left < box.left,
        }[side];
    }
    function isCoveredAlongEdge({ left, top, placement: candidate }: ReturnType<typeof findSpotOn>, box: Box) {
        return candidate === "top" || candidate === "bottom"
            ? left < box.left || left + surface.width > box.right
            : top < box.top || top + surface.height > box.bottom;
    }

    let spot = findSpotOn(placement);
    const flipMainBox = findBoxForFit(mainAxis, FITS.flip);
    if (flipMainBox && isCoveredOnFarEdge(spot, flipMainBox)) {
        const flipped = findSpotOn(OPPOSITE_PLACEMENTS[placement]);
        if (!isCoveredOnFarEdge(flipped, flipMainBox)) spot = flipped;
    }
    const flipAlongBox = findBoxForFit(alongAxis, FITS.flip);
    if (flipAlongBox && spot.align !== "center" && isCoveredAlongEdge(spot, flipAlongBox)) {
        const flipped = findSpotOn(spot.placement, OPPOSITE_ALIGNS[spot.align]);
        if (!isCoveredAlongEdge(flipped, flipAlongBox)) spot = flipped;
    }

    let { left, top } = spot;
    const shiftBox = findBoxForFit(alongAxis, FITS.shift);
    if (shiftBox) {
        if (alongAxis === "x") left = clampSpan(left, surface.width, shiftBox.left + offset, shiftBox.right - offset);
        else top = clampSpan(top, surface.height, shiftBox.top + offset, shiftBox.bottom - offset);
    }
    if (overflow.x === OVERFLOWS.cover) {
        left = clampSpan(left, surface.width, sharedBounds.left + offset, sharedBounds.right - offset);
    }
    if (overflow.y === OVERFLOWS.cover) {
        top = clampSpan(top, surface.height, sharedBounds.top + offset, sharedBounds.bottom - offset);
    }
    const placed = { left, top };
    const { side } = spot;
    const covers = boxesOverlap(
        { ...placed, right: placed.left + surface.width, bottom: placed.top + surface.height },
        anchor,
    );
    const gap = {
        top: placed.top - anchor.bottom,
        bottom: anchor.top - (placed.top + surface.height),
        left: placed.left - anchor.right,
        right: anchor.left - (placed.left + surface.width),
    }[side];
    const closing = covers ? 1 : offset > 0 ? 1 - Math.max(0, Math.min(offset, gap)) / offset : 0;
    const room: Record<Side, number> = {
        top: placed.top - sharedBounds.top,
        right: sharedBounds.right - (placed.left + surface.width),
        bottom: sharedBounds.bottom - (placed.top + surface.height),
        left: placed.left - sharedBounds.left,
    };
    const isPoint = width === 0 && height === 0;
    function reachOf(edge: Side) {
        const wanted = edge === side && !isPoint ? offset + (reach - offset) * closing : reach;
        const mode = overflow[edge === "top" || edge === "bottom" ? "y" : "x"];
        if (mode === OVERFLOWS.spill) return wanted;
        const reached = Math.min(wanted, room[edge]);
        return mode === OVERFLOWS.cover ? Math.max(0, reached) : reached;
    }
    return {
        ...placed,
        reach: { top: reachOf("top"), right: reachOf("right"), bottom: reachOf("bottom"), left: reachOf("left") },
        visible: boxesOverlap(anchor, sharedBounds),
    };
}

/**
 * The fit of each axis for the window and for the scroll container. The most specific setting wins: for the window,
 * `windowX` over `x` over `window` over `all`; for the scroll container, `x` over `all`. `y` works like `x`.
 */
export function resolveFit(settings: {
    all: Fit;
    x: Fit | null;
    y: Fit | null;
    window: Fit | null;
    windowX: Fit | null;
    windowY: Fit | null;
}): ResolvedFit {
    return {
        window: {
            x: settings.windowX ?? settings.x ?? settings.window ?? settings.all,
            y: settings.windowY ?? settings.y ?? settings.window ?? settings.all,
        },
        scroller: { x: settings.x ?? settings.all, y: settings.y ?? settings.all },
    };
}
