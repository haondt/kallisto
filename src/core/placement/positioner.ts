import type { ReactiveController, ReactiveControllerHost } from "lit";
import { EventListeners } from "../listeners.ts";
import { boxesOverlap } from "../math.ts";
import { ElementObservers } from "../observe.ts";
import { type AnchorPoint, isAnchorPoint, type Measure, type Measurement, measureInDom } from "./measure.ts";
import { type Align, type Fit, type Overflow, type Placement, place, resolveFit } from "./place.ts";

/** The settings for placing a surface, as the attributes of a popover give them. */
export type PlacementSettings = {
    placement: Placement;
    align: Align;
    fit: Fit;
    fitX: Fit | null;
    fitY: Fit | null;
    fitWindow: Fit | null;
    fitWindowX: Fit | null;
    fitWindowY: Fit | null;
    overflow: Overflow;
    overflowX: Overflow | null;
    overflowY: Overflow | null;
    /** Turns off the soft fade around the surface. */
    nofade: boolean;
};

function placeInMeasurement(measurement: Measurement, settings: PlacementSettings) {
    const { anchor, scrollers } = measurement;
    const spot = place(
        anchor,
        measurement.surface,
        { window: measurement.window, scroller: scrollers[0]?.visible ?? null },
        {
            placement: settings.placement,
            align: settings.align,
            rtl: measurement.rtl,
            offset: measurement.offset,
            reach: settings.nofade ? 0 : measurement.reach,
            fit: resolveFit({
                all: settings.fit,
                x: settings.fitX,
                y: settings.fitY,
                window: settings.fitWindow,
                windowX: settings.fitWindowX,
                windowY: settings.fitWindowY,
            }),
            overflow: { x: settings.overflowX ?? settings.overflow, y: settings.overflowY ?? settings.overflow },
        },
    );
    // Only the nearest scroller bounds the placement, but any of them can scroll the anchor out of view.
    const isAnchorClipped = scrollers.some((scroller) => !boxesOverlap(anchor, scroller.visible));
    return { ...spot, visible: spot.visible && !isAnchorClipped };
}

function isSameAnchor(a: Element | AnchorPoint | null, b: Element | AnchorPoint | null) {
    return a === b || (isAnchorPoint(a) && isAnchorPoint(b) && a.x === b.x && a.y === b.y);
}

/**
 * Keeps a surface next to its anchor: places it, and places it again whenever the anchor, the surface or anything that
 * scrolls the anchor changes. Only the surface's `left`, `top`, `clip-path` and `visibility` are written. It is hidden
 * when it has no anchor, or when its anchor is out of view.
 *
 * Scrolling is reported and not acted on, so the owner decides whether it places the surface again or closes it. The
 * surface has to be showing, so it has a size, when `track` is called.
 */
export class Positioner implements ReactiveController {
    #host: ReactiveControllerHost & Element;
    #getSurface: () => HTMLElement;
    #readSettings: () => PlacementSettings;
    #reportScroll: () => void;
    #measure: Measure;
    #listeners: EventListeners;
    #observers: ElementObservers;
    #isTracking = false;
    #anchor: Element | AnchorPoint | null = null;

    constructor(
        host: ReactiveControllerHost & Element,
        options: {
            getSurface: () => HTMLElement;
            /** Read each time the surface is placed, so a change to a setting shows in the next placement. */
            readSettings: () => PlacementSettings;
            reportScroll: () => void;
            measure?: Measure;
        },
    ) {
        this.#host = host;
        this.#getSurface = options.getSurface;
        this.#readSettings = options.readSettings;
        this.#reportScroll = options.reportScroll;
        this.#measure = options.measure ?? measureInDom;
        this.#listeners = new EventListeners(host);
        this.#observers = new ElementObservers(host);
        host.addController(this);
    }

    /**
     * Places the surface next to `anchor` and keeps doing so, until `stop`. It can be called again, with the same
     * anchor or another, each time the owner updates. Each call places the surface.
     */
    track(anchor: Element | AnchorPoint | null) {
        const isStarting = !this.#isTracking;
        const isChanged = isStarting || !isSameAnchor(this.#anchor, anchor);
        this.#isTracking = true;
        this.#anchor = anchor;
        if (isChanged) this.#watchAnchorMovement();
        if (isStarting) {
            // Open at page load, the ancestors aren't styled yet, so their scrolling can't be seen until the first frame.
            requestAnimationFrame(() => {
                if (!this.#isTracking) return;
                this.#watchAnchorMovement();
                this.update();
            });
        }
        this.update();
    }

    update = () => {
        if (!this.#isTracking) return;
        const surface = this.#getSurface();
        if (!this.#anchor) {
            surface.style.visibility = "hidden";
            return;
        }
        const { left, top, reach, visible } = placeInMeasurement(
            this.#measure(this.#anchor, surface, this.#host),
            this.#readSettings(),
        );
        surface.style.left = `${left}px`;
        surface.style.top = `${top}px`;
        surface.style.clipPath = `inset(${-reach.top}px ${-reach.right}px ${-reach.bottom}px ${-reach.left}px)`;
        surface.style.visibility = visible ? "" : "hidden";
    };

    stop() {
        this.#isTracking = false;
        this.#anchor = null;
        this.#listeners.clear();
        this.#observers.clear();
    }

    hostDisconnected() {
        this.stop();
    }

    // The anchor moves when the window resizes or scrolls, or when any of its scrolling ancestors does. A scroll event
    // doesn't cross a shadow root, so each ancestor is listened to itself. The layout can also shift it, or resize it or
    // the surface, with no event at all.
    #watchAnchorMovement() {
        this.#listeners.clear();
        this.#observers.clear();
        this.#listeners.add(window, "resize", this.update);
        this.#listeners.add(window, "scroll", this.#reportScroll, { passive: true });
        this.#observers.observeSize(this.#getSurface(), this.update);
        const anchor = this.#anchor;
        if (!anchor) return;
        if (anchor instanceof Element) {
            this.#observers.observeSize(anchor, this.update);
            this.#observers.observeMovement(anchor, this.update);
        }
        for (const { element } of this.#measure(anchor, this.#getSurface(), this.#host).scrollers) {
            this.#listeners.add(element, "scroll", this.#reportScroll, { passive: true });
        }
    }
}
