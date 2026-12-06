import { afterEach, expect, mock, test } from "bun:test";
import { LitElement } from "lit";
import type { AnchorPoint, Measure, Measurement } from "../../../src/core/placement/measure.ts";
import { type PlacementSettings, Positioner } from "../../../src/core/placement/positioner.ts";

class PositionerHost extends LitElement {}
customElements.define("test-positioner-host", PositionerHost);

const SETTINGS: PlacementSettings = {
    placement: "bottom",
    align: "start",
    fit: "none",
    fitX: null,
    fitY: null,
    fitWindow: null,
    fitWindowX: null,
    fitWindowY: null,
    overflow: "spill",
    overflowX: null,
    overflowY: null,
    nofade: false,
};

const ANCHOR_BOX = { left: 100, top: 100, right: 160, bottom: 120 };

function setup(measurement: Partial<Measurement> = {}, settings: Partial<PlacementSettings> = {}) {
    const host = new PositionerHost();
    document.body.append(host);
    const surface = document.createElement("div");
    const liveSettings = { ...SETTINGS, ...settings };
    const liveMeasurement: Measurement = {
        anchor: ANCHOR_BOX,
        surface: { width: 80, height: 50 },
        window: { left: 0, top: 0, right: 1000, bottom: 800 },
        scrollers: [],
        rtl: false,
        offset: 4,
        reach: 8,
        ...measurement,
    };
    const measure = mock<Measure>(() => liveMeasurement);
    const reportScroll = mock(() => {});
    const positioner = new Positioner(host, {
        getSurface: () => surface,
        readSettings: () => liveSettings,
        reportScroll,
        measure,
    });
    return { host, surface, positioner, liveMeasurement, liveSettings, measure, reportScroll };
}

afterEach(() => {
    document.body.innerHTML = "";
});

test("it places the surface below an element anchor, an offset away", () => {
    const { surface, positioner } = setup();
    positioner.track(document.createElement("button"));
    expect([surface.style.left, surface.style.top, surface.style.visibility]).toEqual(["100px", "124px", ""]);
});

test("it places the surface again with the settings as they are now", () => {
    const { surface, positioner, liveSettings } = setup();
    positioner.track(document.createElement("button"));
    liveSettings.placement = "top";
    positioner.update();
    expect(surface.style.top).toBe("46px");
});

test("a point anchor is measured as itself and placed like an anchor with no area", () => {
    const point: AnchorPoint = { x: 300, y: 200 };
    const { surface, positioner, measure, host } = setup({ anchor: { left: 300, top: 200, right: 300, bottom: 200 } });
    positioner.track(point);
    expect(measure).toHaveBeenCalledWith(point, surface, host);
    expect([surface.style.left, surface.style.top]).toEqual(["300px", "204px"]);
});

test("a surface with no anchor is hidden", () => {
    const { surface, positioner } = setup();
    positioner.track(null);
    expect(surface.style.visibility).toBe("hidden");
});

test("the surface is hidden once any scroller clips the anchor, and not only the nearest", () => {
    const inner = { element: document.createElement("div"), visible: { left: 0, top: 0, right: 500, bottom: 500 } };
    const outer = { element: document.createElement("div"), visible: { left: 600, top: 0, right: 900, bottom: 500 } };
    const { surface, positioner, liveMeasurement } = setup({ scrollers: [inner, outer] });
    positioner.track(document.createElement("button"));
    expect(surface.style.visibility).toBe("hidden");

    liveMeasurement.scrollers = [inner];
    positioner.update();
    expect(surface.style.visibility).toBe("");
});

test("without a fade, the shadow reaches only the gap towards the anchor", () => {
    const { surface, positioner } = setup({}, { nofade: true });
    positioner.track(document.createElement("button"));
    expect(surface.style.clipPath).toBe("inset(-4px 0px 0px 0px)");
});

test("a scroll of the window, or of a scroller of the anchor, is reported and doesn't place the surface", () => {
    const scroller = document.createElement("div");
    const { surface, positioner, reportScroll, liveMeasurement } = setup({
        scrollers: [{ element: scroller, visible: { left: 0, top: 0, right: 500, bottom: 500 } }],
    });
    positioner.track(document.createElement("button"));
    liveMeasurement.anchor = { left: 200, top: 200, right: 260, bottom: 220 };

    window.dispatchEvent(new Event("scroll"));
    scroller.dispatchEvent(new Event("scroll"));

    expect(reportScroll).toHaveBeenCalledTimes(2);
    expect(surface.style.left).toBe("100px");
});

test("the surface is placed again when the window resizes", () => {
    const { surface, positioner, liveMeasurement } = setup();
    positioner.track(document.createElement("button"));
    liveMeasurement.anchor = { left: 200, top: 200, right: 260, bottom: 220 };

    window.dispatchEvent(new Event("resize"));

    expect([surface.style.left, surface.style.top]).toEqual(["200px", "224px"]);
});

test("a new anchor is watched in place of the last one, and the same point is not watched again", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    const { positioner, reportScroll, liveMeasurement } = setup();
    positioner.track(document.createElement("button"));
    liveMeasurement.scrollers = [{ element: first, visible: { left: 0, top: 0, right: 500, bottom: 500 } }];
    positioner.track({ x: 1, y: 1 });
    liveMeasurement.scrollers = [{ element: second, visible: { left: 0, top: 0, right: 500, bottom: 500 } }];
    positioner.track({ x: 1, y: 1 });
    positioner.track({ x: 2, y: 2 });

    first.dispatchEvent(new Event("scroll"));
    second.dispatchEvent(new Event("scroll"));

    expect(reportScroll).toHaveBeenCalledTimes(1);
});

test("after it stops, scrolling is not reported and the surface is not placed", () => {
    const { surface, positioner, reportScroll, liveMeasurement } = setup();
    positioner.track(document.createElement("button"));
    positioner.stop();
    liveMeasurement.anchor = { left: 200, top: 200, right: 260, bottom: 220 };

    window.dispatchEvent(new Event("scroll"));
    window.dispatchEvent(new Event("resize"));
    positioner.update();

    expect(reportScroll).not.toHaveBeenCalled();
    expect(surface.style.left).toBe("100px");
});

test("it stops when the host disconnects", () => {
    const { host, positioner, reportScroll } = setup();
    positioner.track(document.createElement("button"));
    host.remove();
    window.dispatchEvent(new Event("scroll"));
    expect(reportScroll).not.toHaveBeenCalled();
});
