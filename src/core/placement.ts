export const PLACEMENTS = { top: "top", bottom: "bottom", start: "start", end: "end" } as const;
export type Placement = (typeof PLACEMENTS)[keyof typeof PLACEMENTS];
export const ALIGNS = { start: "start", center: "center", end: "end" } as const;
export type Align = (typeof ALIGNS)[keyof typeof ALIGNS];
/** What a surface does when `bounds` would cover part of it: stay inside them, be cut off by them, flip to the other side first, or ignore them. */
export const OVERFLOWS = {
    clamp: "clamp",
    clip: "clip",
    flip: "flip",
    visible: "visible",
    flipVisible: "flip-visible",
} as const;
export type Overflow = (typeof OVERFLOWS)[keyof typeof OVERFLOWS];
const OPPOSITE_PLACEMENTS = { top: "bottom", bottom: "top", start: "end", end: "start" } as const;
/** The physical edge of the surface that faces the anchor. */
export const SIDES = { top: "top", right: "right", bottom: "bottom", left: "left" } as const;
export type Side = (typeof SIDES)[keyof typeof SIDES];

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Where a surface goes next to an anchor, in viewport coordinates, kept `offset` inside `bounds`.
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
 * follow the text direction. `offset` is the gap between them.
 *
 * With `overflow` "clamp", `bounds` push the surface back so it stays inside them, and it can end up covering the anchor:
 *
 *   ─ ─ bounds.top ─ ─ ─ ─ ─
 *   ┌─────────┐
 *   │ surface │
 *   └─────────┘
 *   │ anchor  │
 *   └─────────┘
 *
 * The surface casts a shadow that reaches `reach` past each edge. It is cut at the edges of `bounds`, and on the edge
 * facing the anchor it reaches only `offset` so it doesn't cover the anchor. As the gap closes it grows to `reach`, and
 * it is `reach` once the surface covers the anchor. `reach` in the result is how far the shadow may extend past each side.
 * `visible` is false when the anchor is entirely outside `bounds`.
 *
 * With `overflow` "clip" the surface is not pushed back: whatever `bounds` cover is cut off, which a negative `reach`
 * expresses. "flip" is "clip", except that a surface the `bounds` cover on its far edge moves to the opposite
 * `placement` if it fits there. "visible" ignores `bounds` except for `visible`: the surface and its shadow go over them.
 * "flip-visible" is "visible", except that it flips like "flip" when the opposite `placement` fits.
 */
export function place(
    anchor: Box,
    surface: { width: number; height: number },
    bounds: Box,
    {
        placement,
        align,
        rtl,
        offset,
        reach,
        overflow,
    }: { placement: Placement; align: Align; rtl: boolean; offset: number; reach: number; overflow: Overflow },
) {
    const width = anchor.right - anchor.left;
    const height = anchor.bottom - anchor.top;
    // Start and end edges, as left and right.
    const [startX, endX] = rtl
        ? [anchor.right - surface.width, anchor.left]
        : [anchor.left, anchor.right - surface.width];
    const alongX = align === "start" ? startX : align === "end" ? endX : anchor.left + (width - surface.width) / 2;
    const alongY =
        align === "start"
            ? anchor.top
            : align === "end"
              ? anchor.bottom - surface.height
              : anchor.top + (height - surface.height) / 2;

    function findSpotOn(candidate: Placement) {
        let left = alongX;
        let top = alongY;
        let side: Side;
        if (candidate === "top" || candidate === "bottom") {
            top = candidate === "top" ? anchor.top - surface.height - offset : anchor.bottom + offset;
            side = candidate === "top" ? "bottom" : "top";
        } else {
            const right = (candidate === "end") !== rtl;
            left = right ? anchor.right + offset : anchor.left - surface.width - offset;
            side = right ? "left" : "right";
        }
        return { left, top, side };
    }
    function isCoveredOnFarEdge({ left, top, side }: ReturnType<typeof findSpotOn>) {
        return {
            top: top + surface.height > bounds.bottom,
            bottom: top < bounds.top,
            left: left + surface.width > bounds.right,
            right: left < bounds.left,
        }[side];
    }
    let spot = findSpotOn(placement);
    if ((overflow === OVERFLOWS.flip || overflow === OVERFLOWS.flipVisible) && isCoveredOnFarEdge(spot)) {
        const flipped = findSpotOn(OPPOSITE_PLACEMENTS[placement]);
        if (!isCoveredOnFarEdge(flipped)) spot = flipped;
    }
    const { side } = spot;
    function clamp(value: number, size: number, min: number, max: number) {
        return Math.max(min, Math.min(value, max - size));
    }
    const placed =
        overflow === OVERFLOWS.clamp
            ? {
                  left: clamp(spot.left, surface.width, bounds.left + offset, bounds.right - offset),
                  top: clamp(spot.top, surface.height, bounds.top + offset, bounds.bottom - offset),
              }
            : { left: spot.left, top: spot.top };
    const covers =
        placed.left < anchor.right &&
        placed.left + surface.width > anchor.left &&
        placed.top < anchor.bottom &&
        placed.top + surface.height > anchor.top;
    const gap = {
        top: placed.top - anchor.bottom,
        bottom: anchor.top - (placed.top + surface.height),
        left: placed.left - anchor.right,
        right: anchor.left - (placed.left + surface.width),
    }[side];
    const closing = covers ? 1 : offset > 0 ? 1 - Math.max(0, Math.min(offset, gap)) / offset : 0;
    const room: Record<Side, number> = {
        top: placed.top - bounds.top,
        right: bounds.right - (placed.left + surface.width),
        bottom: bounds.bottom - (placed.top + surface.height),
        left: placed.left - bounds.left,
    };
    function reachOf(edge: Side) {
        const wanted = edge === side ? offset + (reach - offset) * closing : reach;
        if (overflow === OVERFLOWS.visible || overflow === OVERFLOWS.flipVisible) return wanted;
        const reached = Math.min(wanted, room[edge]);
        return overflow === OVERFLOWS.clamp ? Math.max(0, reached) : reached;
    }
    return {
        ...placed,
        reach: { top: reachOf("top"), right: reachOf("right"), bottom: reachOf("bottom"), left: reachOf("left") },
        visible:
            anchor.right > bounds.left &&
            anchor.left < bounds.right &&
            anchor.bottom > bounds.top &&
            anchor.top < bounds.bottom,
    };
}
