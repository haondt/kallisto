export const PLACEMENTS = ["top", "bottom", "start", "end"] as const;
export type Placement = (typeof PLACEMENTS)[number];
export const ALIGNS = ["start", "center", "end"] as const;
export type Align = (typeof ALIGNS)[number];
/** The physical edge of the surface that faces the anchor. */
export const SIDES = { top: "top", right: "right", bottom: "bottom", left: "left" } as const;
export type Side = (typeof SIDES)[keyof typeof SIDES];

type Box = { left: number; top: number; right: number; bottom: number };

/**
 * Where a surface goes next to an anchor, in viewport coordinates, kept inside the viewport. `placement` is the side
 * of the anchor it sits on and `align` the edge it lines up with; `start` and `end` follow the text direction.
 */
export function place(
    anchor: Box,
    surface: { width: number; height: number },
    viewport: { width: number; height: number },
    { placement, align, rtl }: { placement: Placement; align: Align; rtl: boolean },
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
        top = placement === "top" ? anchor.top - surface.height : anchor.bottom;
        side = placement === "top" ? "bottom" : "top";
    } else {
        const right = (placement === "end") !== rtl;
        left = right ? anchor.right : anchor.left - surface.width;
        side = right ? "left" : "right";
    }
    function clamp(value: number, size: number, max: number) {
        return Math.max(0, Math.min(value, max - size));
    }
    return {
        left: clamp(left, surface.width, viewport.width),
        top: clamp(top, surface.height, viewport.height),
        side,
    };
}
