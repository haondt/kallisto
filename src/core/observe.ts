import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { Teardown } from "./function.ts";

const OFF_SCREEN_RETRY_MS = 100;

// An element can move without any scroll or resize event: content above it grows, a sibling collapses, a font loads.
// It is watched with an IntersectionObserver whose root is shrunk to the element's box, so the ratio drops below its
// starting value as soon as the element is no longer exactly there. Each move watches again from the new box.
function observeElementMovement(element: Element, reportMove: () => void) {
    let intersectionObserver: IntersectionObserver | null = null;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const documentElement = element.ownerDocument.documentElement;

    function disconnect() {
        clearTimeout(retryTimer);
        intersectionObserver?.disconnect();
        intersectionObserver = null;
    }

    function observeCurrentBox(shouldReportMove: boolean, threshold = 1) {
        disconnect();
        const box = element.getBoundingClientRect();
        if (shouldReportMove) reportMove();
        if (!box.width || !box.height) return;
        const rootMargin = [
            -Math.floor(box.top),
            -Math.floor(documentElement.clientWidth - (box.left + box.width)),
            -Math.floor(documentElement.clientHeight - (box.top + box.height)),
            -Math.floor(box.left),
        ]
            .map((inset) => `${inset}px`)
            .join(" ");
        let isFirstEntry = true;
        intersectionObserver = new IntersectionObserver(
            ([entry]) => {
                const ratio = entry!.intersectionRatio;
                if (ratio !== threshold) {
                    if (!isFirstEntry) return observeCurrentBox(true);
                    // Not on screen, so it can't be told apart from a move. Look again later.
                    if (!ratio) retryTimer = setTimeout(() => observeCurrentBox(true, 1e-7), OFF_SCREEN_RETRY_MS);
                    else observeCurrentBox(true, ratio);
                }
                const currentBox = element.getBoundingClientRect();
                if (
                    ratio === 1 &&
                    (currentBox.top !== box.top ||
                        currentBox.left !== box.left ||
                        currentBox.width !== box.width ||
                        currentBox.height !== box.height)
                )
                    observeCurrentBox(true);
                isFirstEntry = false;
            },
            { rootMargin, threshold: Math.min(1, Math.max(0, threshold)) || 1, root: element.ownerDocument },
        );
        intersectionObserver.observe(element);
    }

    observeCurrentBox(false);
    return disconnect;
}

/**
 * Watchers on elements that tell a component when they change size, move on screen or scroll, dropped together. They are also
 * dropped when the component disconnects.
 */
export class LayoutObservers implements ReactiveController {
    #disconnectors: Teardown[] = [];

    constructor(host: ReactiveControllerHost) {
        host.addController(this);
    }

    /** Calls `reportSizeChange` once now and again each time `element` changes size. */
    observeSize(element: Element, reportSizeChange: () => void) {
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(reportSizeChange);
        observer.observe(element);
        this.#disconnectors.push(() => observer.disconnect());
    }

    /** Calls `reportMove` each time `element` moves on screen without a scroll or window resize. */
    observeMovement(element: Element, reportMove: () => void) {
        if (typeof IntersectionObserver === "undefined") return;
        this.#disconnectors.push(observeElementMovement(element, reportMove));
    }

    /** Calls `reportIntersection` with the last entry each time `element` crosses an edge of `root`, shrunk by `rootMargin`, and once now. Returns a function that stops it. */
    observeIntersection(
        element: Element,
        reportIntersection: (entry: IntersectionObserverEntry) => void,
        options: IntersectionObserverInit = {},
    ): Teardown {
        if (typeof IntersectionObserver === "undefined") return () => {};
        const observer = new IntersectionObserver(
            (entries) => reportIntersection(entries[entries.length - 1]!),
            options,
        );
        observer.observe(element);
        const stop = () => {
            observer.disconnect();
            this.#disconnectors = this.#disconnectors.filter((disconnect) => disconnect !== stop);
        };
        this.#disconnectors.push(stop);
        return stop;
    }

    /** Calls `reportVisibility` with whether `element` is on screen, now and each time that changes. Returns a function that stops it. */
    observeVisibility(element: Element, reportVisibility: (isVisible: boolean) => void): Teardown {
        return this.observeIntersection(element, (entry) => reportVisibility(entry.isIntersecting));
    }

    /** Calls `reportScroll` each time `scroller` scrolls. Returns a function that stops it. */
    observeScroll(scroller: EventTarget, reportScroll: () => void): Teardown {
        scroller.addEventListener("scroll", reportScroll, { passive: true });
        const stop = () => {
            scroller.removeEventListener("scroll", reportScroll);
            this.#disconnectors = this.#disconnectors.filter((disconnect) => disconnect !== stop);
        };
        this.#disconnectors.push(stop);
        return stop;
    }

    clear() {
        for (const disconnect of this.#disconnectors) disconnect();
        this.#disconnectors = [];
    }

    hostDisconnected() {
        this.clear();
    }
}

/** Watches the host for DOM changes while it is connected. Without a callback, the host updates. */
export class ObserveMutations implements ReactiveController {
    #host: ReactiveControllerHost & Element;
    #options: MutationObserverInit;
    #observer: MutationObserver;

    constructor(
        host: ReactiveControllerHost & Element,
        options: MutationObserverInit,
        respondToMutations: () => void = () => host.requestUpdate(),
    ) {
        this.#host = host;
        this.#options = options;
        this.#observer = new MutationObserver(respondToMutations);
        host.addController(this);
    }

    hostConnected() {
        this.#observer.observe(this.#host, this.#options);
    }

    hostDisconnected() {
        this.#observer.disconnect();
    }

    /* Drops DOM changes that have been detected but not yet processed by the callback */
    takeRecords() {
        return this.#observer.takeRecords();
    }
}
