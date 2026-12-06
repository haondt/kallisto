import { expect, test } from "bun:test";
import { type Fit, type Overflow, place, resolveFit } from "../../../src/core/placement/place.ts";

const surface = { width: 100, height: 60 };
const options = { align: "start", rtl: false, offset: 4, reach: 0 } as const;
const windowBox = { left: 0, top: 0, right: 400, bottom: 300 };
const bounds = { window: windowBox, scroller: null };
function anchorAt(left: number, top: number) {
    return { left, top, right: left + 40, bottom: top + 20 };
}
function fitEverywhere(x: Fit, y: Fit = x) {
    return { window: { x, y }, scroller: { x, y } };
}
function overflowPerAxis(x: Overflow, y: Overflow = x) {
    return { x, y };
}

test("cover pushes a surface back inside the bounds, over the anchor", () => {
    const spot = place(anchorAt(150, 20), surface, bounds, {
        ...options,
        placement: "top",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("cover"),
    });
    expect(spot.top).toBe(4);
});

test("clip leaves a surface where it falls and cuts off what the bounds cover", () => {
    const spot = place(anchorAt(150, 20), surface, bounds, {
        ...options,
        placement: "top",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("clip"),
    });
    expect(spot.top).toBe(20 - 60 - 4);
    expect(spot.reach.top).toBe(-44);
});

test("spill leaves a surface where it falls and cuts nothing off", () => {
    const spot = place(anchorAt(150, 20), surface, bounds, {
        ...options,
        reach: 10,
        placement: "top",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("spill"),
    });
    expect(spot.top).toBe(20 - 60 - 4);
    expect(spot.reach.top).toBe(10);
});

test("flip moves a covered surface to the opposite placement", () => {
    const spot = place(anchorAt(150, 20), surface, bounds, {
        ...options,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(spot.top).toBe(20 + 20 + 4);
});

test("flip keeps the placement when it is not covered", () => {
    const spot = place(anchorAt(150, 150), surface, bounds, {
        ...options,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(spot.top).toBe(150 - 60 - 4);
});

test("flip leaves the surface to overflow when the opposite placement is covered too", () => {
    const tight = { window: { ...windowBox, bottom: 80 }, scroller: null };
    const clipped = place(anchorAt(150, 20), surface, tight, {
        ...options,
        reach: 10,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(clipped.top).toBe(20 - 60 - 4);
    expect(clipped.reach.top).toBe(-44);
    const spilled = place(anchorAt(150, 20), surface, tight, {
        ...options,
        reach: 10,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("spill"),
    });
    expect(spilled.top).toBe(20 - 60 - 4);
    expect(spilled.reach.top).toBe(10);
});

test("flip, then cover, pushes the surface over the anchor only when neither side has room", () => {
    const tight = { window: { ...windowBox, bottom: 80 }, scroller: null };
    const spot = place(anchorAt(150, 20), surface, tight, {
        ...options,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("cover"),
    });
    expect(spot.top).toBe(4);
});

test("flip follows the text direction between start and end", () => {
    const spot = place(anchorAt(20, 100), surface, bounds, {
        ...options,
        placement: "start",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(spot.left).toBe(60 + 4);
    const rtl = place(anchorAt(340, 100), surface, bounds, {
        ...options,
        rtl: true,
        placement: "start",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(rtl.left).toBe(340 - 100 - 4);
});

test("flip lines a surface up with the anchor's other edge when it runs past the bounds along it", () => {
    const spot = place(anchorAt(350, 100), surface, bounds, {
        ...options,
        placement: "bottom",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("spill"),
    });
    expect(spot.left).toBe(390 - 100);
    expect(spot.top).toBe(100 + 20 + 4);
});

test("flip keeps the alignment when the opposite one is covered too, and when nothing is covered", () => {
    const narrow = { window: { ...windowBox, right: 90 }, scroller: null };
    const covered = place(anchorAt(30, 100), surface, narrow, {
        ...options,
        placement: "bottom",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(covered.left).toBe(30);
    const fitting = place(anchorAt(100, 100), surface, bounds, {
        ...options,
        placement: "bottom",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(fitting.left).toBe(100);
});

test("flip works along the edge for start and end placements too", () => {
    const spot = place(anchorAt(150, 270), surface, bounds, {
        ...options,
        placement: "end",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("clip"),
    });
    expect(spot.top).toBe(290 - 60);
});

test("shift slides a surface along the anchor's edge to stay inside the bounds", () => {
    const spot = place(anchorAt(350, 100), surface, bounds, {
        ...options,
        placement: "bottom",
        fit: fitEverywhere("shift"),
        overflow: overflowPerAxis("spill"),
    });
    expect(spot.left).toBe(400 - 4 - 100);
    expect(spot.top).toBe(100 + 20 + 4);
});

test("shift does nothing on the axis of the placement, so it never covers the anchor", () => {
    const spot = place(anchorAt(150, 20), surface, bounds, {
        ...options,
        placement: "top",
        fit: fitEverywhere("shift"),
        overflow: overflowPerAxis("spill"),
    });
    expect(spot.top).toBe(20 - 60 - 4);
});

test("fit with no room to spare leaves the rest to overflow, per axis", () => {
    const spot = place(anchorAt(-30, 100), surface, bounds, {
        ...options,
        reach: 10,
        placement: "bottom",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("clip", "spill"),
    });
    expect(spot.left).toBe(-30);
    expect(spot.reach.left).toBe(-30);
    expect(spot.reach.bottom).toBe(10);
    const covered = place(anchorAt(-30, 100), surface, bounds, {
        ...options,
        placement: "bottom",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("cover", "spill"),
    });
    expect(covered.left).toBe(4);
});

test("a fit for the window alone ignores the scroll container, which a fit for both respects", () => {
    const scrolled = { window: windowBox, scroller: { ...windowBox, top: 100 } };
    const anchor = anchorAt(150, 110);
    const both = place(anchor, surface, scrolled, {
        ...options,
        placement: "top",
        fit: fitEverywhere("flip"),
        overflow: overflowPerAxis("spill"),
    });
    expect(both.top).toBe(110 + 20 + 4);
    const windowOnly = place(anchor, surface, scrolled, {
        ...options,
        placement: "top",
        fit: { window: { x: "none", y: "flip" }, scroller: { x: "none", y: "none" } },
        overflow: overflowPerAxis("spill"),
    });
    expect(windowOnly.top).toBe(110 - 60 - 4);
});

test("a shift for the window alone slides a surface over the scroll container but not off the window", () => {
    const scrolled = { window: windowBox, scroller: { ...windowBox, left: 100 } };
    const spot = place(anchorAt(20, 100), surface, scrolled, {
        ...options,
        placement: "bottom",
        fit: { window: { x: "shift", y: "none" }, scroller: { x: "none", y: "none" } },
        overflow: overflowPerAxis("spill"),
    });
    expect(spot.left).toBe(20);
});

test("the shadow stops at the offset on the edge facing an anchor, unless the anchor has no area", () => {
    const shadowed = {
        ...options,
        reach: 10,
        placement: "bottom",
        fit: fitEverywhere("none"),
        overflow: overflowPerAxis("clip"),
    } as const;
    const box = place({ left: 100, top: 100, right: 140, bottom: 120 }, surface, bounds, shadowed);
    expect(box.reach.top).toBe(4);
    const point = place({ left: 100, top: 100, right: 100, bottom: 100 }, surface, bounds, shadowed);
    expect(point.reach.top).toBe(10);
});

test("the most specific fit wins", () => {
    const unset = { all: "none", x: null, y: null, window: null, windowX: null, windowY: null } as const;
    expect(resolveFit({ ...unset, all: "flip" })).toEqual({
        window: { x: "flip", y: "flip" },
        scroller: { x: "flip", y: "flip" },
    });
    expect(resolveFit({ ...unset, all: "flip", window: "shift", y: "none", windowX: "none" })).toEqual({
        window: { x: "none", y: "none" },
        scroller: { x: "flip", y: "none" },
    });
    expect(resolveFit({ ...unset, window: "shift", x: "flip" })).toEqual({
        window: { x: "flip", y: "shift" },
        scroller: { x: "flip", y: "none" },
    });
});
