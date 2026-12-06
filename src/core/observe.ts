import type { ReactiveController, ReactiveControllerHost } from "lit";
import type { Releasable } from "./releasable.ts";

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

const NOTHING_OBSERVED: Releasable = { release() {} };

/**
 * Watchers on elements that tell a component when they change size, move on screen, scroll or have their DOM changed.
 * Those on elements the component found are dropped together by `clear`, and when it disconnects. A watcher on the host
 * itself outlives both, and watches again each time the host connects.
 */
export class ElementObservers implements ReactiveController {
    #host: ReactiveControllerHost & Element;
    #releasers: (() => void)[] = [];
    #hostMutationWatches = new Set<{ observer: MutationObserver; options: MutationObserverInit }>();

    constructor(host: ReactiveControllerHost & Element) {
        this.#host = host;
        host.addController(this);
    }

    /** Calls `reportSizeChange` once now and again each time `element` changes size. */
    observeSize(element: Element, reportSizeChange: () => void): Releasable {
        if (typeof ResizeObserver === "undefined") return NOTHING_OBSERVED;
        const observer = new ResizeObserver(reportSizeChange);
        observer.observe(element);
        return this.#track(() => observer.disconnect());
    }

    /** Calls `reportMove` each time `element` moves on screen without a scroll or window resize. */
    observeMovement(element: Element, reportMove: () => void): Releasable {
        if (typeof IntersectionObserver === "undefined") return NOTHING_OBSERVED;
        return this.#track(observeElementMovement(element, reportMove));
    }

    /** Calls `reportIntersection` with the last entry each time `element` crosses an edge of `root`, shrunk by `rootMargin`, and once now. */
    observeIntersection(
        element: Element,
        reportIntersection: (entry: IntersectionObserverEntry) => void,
        options: IntersectionObserverInit = {},
    ): Releasable {
        if (typeof IntersectionObserver === "undefined") return NOTHING_OBSERVED;
        const observer = new IntersectionObserver(
            (entries) => reportIntersection(entries[entries.length - 1]!),
            options,
        );
        observer.observe(element);
        return this.#track(() => observer.disconnect());
    }

    /** Calls `reportVisibility` with whether `element` is on screen, now and each time that changes. */
    observeVisibility(element: Element, reportVisibility: (isVisible: boolean) => void): Releasable {
        return this.observeIntersection(element, (entry) => reportVisibility(entry.isIntersecting));
    }

    /** Calls `reportScroll` each time `scroller` scrolls. */
    observeScroll(scroller: EventTarget, reportScroll: () => void): Releasable {
        scroller.addEventListener("scroll", reportScroll, { passive: true });
        return this.#track(() => scroller.removeEventListener("scroll", reportScroll));
    }

    /** Calls `reportMutations` each time `target` changes in a way `options` names. `takeRecords` drops the changes not yet reported. */
    observeMutations(target: Node, options: MutationObserverInit, reportMutations: () => void) {
        const observer = new MutationObserver(reportMutations);
        observer.observe(target, options);
        return { ...this.#track(() => observer.disconnect()), takeRecords: () => observer.takeRecords() };
    }

    /**
     * Calls `reportResolved` once with the element `tryResolve` returns, when a change under `root` makes it return
     * one, and stops watching. For a target that may not exist yet.
     */
    observeMutationsUntilResolved(
        root: Node,
        tryResolve: () => Element | null,
        reportResolved: (element: Element) => void,
    ): Releasable {
        const watch = this.observeMutations(root, { childList: true, subtree: true }, () => {
            const element = tryResolve();
            if (!element) return;
            watch.release();
            reportResolved(element);
        });
        return watch;
    }

    /** Calls `reportRemoved` once, when `element` is no longer in the tree it was in, and stops watching. */
    observeRemoval(element: Element, reportRemoved: () => void): Releasable {
        const watch = this.observeMutations(element.getRootNode(), { childList: true, subtree: true }, () => {
            if (element.isConnected) return;
            watch.release();
            reportRemoved();
        });
        return watch;
    }

    /**
     * Like `observeMutations`, on the host, for as long as it is connected. `clear` leaves it be. Without a callback,
     * the host updates.
     */
    observeHostMutations(
        options: MutationObserverInit,
        reportMutations: () => void = () => this.#host.requestUpdate(),
    ) {
        const watch = { observer: new MutationObserver(reportMutations), options };
        this.#hostMutationWatches.add(watch);
        if (this.#host.isConnected) watch.observer.observe(this.#host, options);
        return {
            release: () => {
                watch.observer.disconnect();
                this.#hostMutationWatches.delete(watch);
            },
            takeRecords: () => watch.observer.takeRecords(),
        };
    }

    #track(release: () => void): Releasable {
        const releaseOnce = () => {
            this.#releasers = this.#releasers.filter((releaser) => releaser !== releaseOnce);
            release();
        };
        this.#releasers.push(releaseOnce);
        return { release: releaseOnce };
    }

    clear() {
        const releasers = this.#releasers;
        this.#releasers = [];
        for (const release of releasers) release();
    }

    hostConnected() {
        for (const { observer, options } of this.#hostMutationWatches) observer.observe(this.#host, options);
    }

    hostDisconnected() {
        this.clear();
        for (const { observer } of this.#hostMutationWatches) observer.disconnect();
    }
}
