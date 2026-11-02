export const PLACEMENTS = ["top", "bottom", "start", "end"] as const;
export type Placement = (typeof PLACEMENTS)[number];
export const ALIGNS = ["start", "center", "end"] as const;
export type Align = (typeof ALIGNS)[number];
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
 * When `bounds` pushes the surface back, it can end up covering the anchor:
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
    }: { placement: Placement; align: Align; rtl: boolean; offset: number; reach: number },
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

    let left = alongX;
    let top = alongY;
    let side: Side;
    if (placement === "top" || placement === "bottom") {
        top = placement === "top" ? anchor.top - surface.height - offset : anchor.bottom + offset;
        side = placement === "top" ? "bottom" : "top";
    } else {
        const right = (placement === "end") !== rtl;
        left = right ? anchor.right + offset : anchor.left - surface.width - offset;
        side = right ? "left" : "right";
    }
    function clamp(value: number, size: number, min: number, max: number) {
        return Math.max(min, Math.min(value, max - size));
    }
    const placed = {
        left: clamp(left, surface.width, bounds.left + offset, bounds.right - offset),
        top: clamp(top, surface.height, bounds.top + offset, bounds.bottom - offset),
    };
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
        return Math.max(0, Math.min(wanted, room[edge]));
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
