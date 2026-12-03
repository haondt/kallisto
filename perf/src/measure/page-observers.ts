export interface PageObserverOptions {
    readyEvent: string;
    expectedItemCount: number;
    interactionAction: "type" | "click";
    // Custom elements that are never registered, because they are only there for their CSS
    unregisteredByDesign: string[];
    // Custom elements whose tag starts with this are ready once they have the `ready` custom state, not once defined
    readyStatePrefix: string;
}

export interface PerfState {
    readyTimeMs: number | null;
    paintedTimeMs: number | null;
    firstContentfulPaintMs: number | null;
    largestContentfulPaintMs: number;
    cumulativeLayoutShift: number;
    longTasks: { startMs: number; durationMs: number }[];
    interactionLatencyMs: number | null;
}

type LayoutShiftEntry = PerformanceEntry & { value: number; hadRecentInput: boolean };

export const PERF_STATE_KEY = "__perf";

// Runs in the page before any of its scripts, through `addInitScript`, so it is serialized and cannot use imports.
// `painted` is the framework-independent ready time: every item present, no undefined custom elements, the last item
// is visible, every custom element is defined and every one with the ready-state prefix is ready, in any shadow root,
// and two frames rendered since.
export function installPageObservers({
    readyEvent,
    expectedItemCount,
    interactionAction,
    unregisteredByDesign,
    readyStatePrefix,
}: PageObserverOptions) {
    const state: PerfState = {
        readyTimeMs: null,
        paintedTimeMs: null,
        firstContentfulPaintMs: null,
        largestContentfulPaintMs: 0,
        cumulativeLayoutShift: 0,
        longTasks: [],
        interactionLatencyMs: null,
    };
    (window as unknown as Record<string, PerfState>).__perf = state;

    window.addEventListener(readyEvent, () => {
        state.readyTimeMs = performance.now();
    });

    new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) state.largestContentfulPaintMs = entry.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });

    new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as LayoutShiftEntry[]) {
            if (!entry.hadRecentInput) state.cumulativeLayoutShift += entry.value;
        }
    }).observe({ type: "layout-shift", buffered: true });

    new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
            if (entry.name === "first-contentful-paint") state.firstContentfulPaintMs = entry.startTime;
        }
    }).observe({ type: "paint", buffered: true });

    new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
            state.longTasks.push({ startMs: entry.startTime, durationMs: entry.duration });
        }
    }).observe({ type: "longtask", buffered: true });

    // `:not(:defined)` doesn't look inside shadow roots, so it only finds an element a component renders once the rest of
    // the page is ready. Walking every shadow root is slow, so it is left until the cheap checks pass
    const isUnfinished = (element: Element) => {
        if (!element.localName.includes("-") || unregisteredByDesign.includes(element.localName)) return false;
        if (element.localName.startsWith(readyStatePrefix)) return !element.matches(":state(ready)");
        return !customElements.get(element.localName);
    };
    const hasUnfinishedElement = (root: ParentNode): boolean => {
        for (const element of root.querySelectorAll("*")) {
            if (isUnfinished(element)) return true;
            if (element.shadowRoot && hasUnfinishedElement(element.shadowRoot)) return true;
        }
        return false;
    };
    const isEveryCardRendered = () => {
        const items = document.querySelectorAll("[data-perf-item]");
        if (items.length !== expectedItemCount) return false;
        if ([...document.querySelectorAll(":not(:defined)")].some((element) => !unregisteredByDesign.includes(element.localName))) {
            return false;
        }
        if (!items[items.length - 1]?.checkVisibility({ visibilityProperty: true })) return false;
        return !hasUnfinishedElement(document);
    };
    const pollUntilRendered = () => {
        if (!isEveryCardRendered()) return requestAnimationFrame(pollUntilRendered);
        requestAnimationFrame(() =>
            requestAnimationFrame(() => {
                state.paintedTimeMs = performance.now();
            }),
        );
    };
    requestAnimationFrame(pollUntilRendered);

    // Input to the second frame after it, which is when the change has been presented
    window.addEventListener(
        interactionAction === "type" ? "keydown" : "click",
        (event) => {
            requestAnimationFrame(() =>
                requestAnimationFrame(() => {
                    state.interactionLatencyMs = performance.now() - event.timeStamp;
                }),
            );
        },
        { capture: true, once: true },
    );
}
