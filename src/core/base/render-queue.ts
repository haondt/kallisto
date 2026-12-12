import { getConfig } from "../config/configuration.ts";
import { PROGRESSIVE_DURING, PROGRESSIVE_ORDERS, type ProgressiveSettings } from "../config/progressive-settings.ts";
import { compareByDocumentOrder } from "../dom/document-order.ts";
import { getFlatTreeParent } from "../dom/flat-tree.ts";
import { PriorityQueue } from "../priority-queue.ts";

const BACKGROUND_TAB_FRAME_TIMEOUT_MS = 100;

class QueuedActivation {
    constructor(element: Element, activate: () => Promise<unknown>, getDepth: () => number) {
        this.element = element;
        this.activate = activate;
        this.#getDepth = getDepth;
    }
    element: Element;
    activate: () => Promise<unknown>;

    #depth: number | undefined;
    #getDepth: () => number;
    get depth() {
        if (this.#depth === undefined) this.#depth = this.#getDepth();
        return this.#depth;
    }
}

function getElementDepth(element: Element) {
    let depth = 0;
    for (let node = getFlatTreeParent(element); node; node = getFlatTreeParent(node)) depth++;
    return depth;
}

function waitForPaint(): Promise<void> {
    return new Promise((resolve) => {
        // A background tab gets no animation frames.
        const backgroundTabTimer = setTimeout(resolve, BACKGROUND_TAB_FRAME_TIMEOUT_MS);
        requestAnimationFrame(() =>
            setTimeout(() => {
                clearTimeout(backgroundTabTimer);
                resolve();
            }),
        );
    });
}
/**
 * Spreads the first activation of elements over frames, in document order or shallowest first. Either way a parent is
 * activated before the children it was queued with.
 */
export class RenderQueue {
    #queuedElements = new Set<Element>();
    #queuedActivations: PriorityQueue<QueuedActivation> | undefined = undefined;
    private get queuedActivations(): PriorityQueue<QueuedActivation> {
        if (this.#queuedActivations === undefined) {
            if (this.#settings?.order === PROGRESSIVE_ORDERS.breadth)
                this.#queuedActivations = new PriorityQueue<QueuedActivation>((a, b) => {
                    if (a.depth === b.depth) return compareByDocumentOrder(a.element, b.element) < 0;
                    return a.depth < b.depth;
                });
            else
                this.#queuedActivations = new PriorityQueue<QueuedActivation>(
                    (a, b) => compareByDocumentOrder(a.element, b.element) < 0,
                );
        }

        return this.#queuedActivations;
    }
    get #settings(): ProgressiveSettings | null {
        return getConfig().progressive;
    }
    #documentLoaded: boolean | undefined = undefined;
    #isDraining = false;

    get #settingsIfShouldUseQueue() {
        if (!this.#settings) return null;
        if (this.#settings.during === PROGRESSIVE_DURING.load) {
            if (this.#documentLoaded === undefined) {
                this.#documentLoaded = false;
                if (document.readyState === "complete") this.#documentLoaded = true;
                else
                    window.addEventListener(
                        "load",
                        () => {
                            this.#documentLoaded = true;
                        },
                        { once: true },
                    );
            }
            if (this.#documentLoaded) return null;
        }
        return this.#settings;
    }

    enqueue(element: Element, activate: () => Promise<unknown>) {
        if (this.#queuedElements.has(element)) return;
        if (!this.#settingsIfShouldUseQueue) {
            void activate();
            return;
        }
        this.#queuedElements.add(element);
        this.queuedActivations.push(new QueuedActivation(element, activate, () => getElementDepth(element)));
        queueMicrotask(() => void this.#drain());
    }

    async #drain() {
        // skip if there is already a drain in progress
        if (this.#isDraining) return;
        this.#isDraining = true;

        const settings = this.#settingsIfShouldUseQueue;

        let blockedSince = performance.now();
        let lastFrameMs = 0;
        while (true) {
            const next = this.queuedActivations.pop();
            if (!next) break;
            this.#queuedElements.delete(next.element);

            try {
                await next.activate();
            } catch (error) {
                // One element that throws must not leave the rest of the page unrendered.
                reportError(error);
            }

            if (!settings) continue;

            const blockLimitMs = Math.max(settings.minBlockLimitMs, Math.min(lastFrameMs, settings.maxBlockLimitMs));
            const activationFinishedAt = performance.now();
            if (activationFinishedAt - blockedSince < blockLimitMs) continue;

            await waitForPaint();
            blockedSince = performance.now();
            lastFrameMs = blockedSince - activationFinishedAt;
        }

        this.#isDraining = false;
    }
}

export const renderQueue = new RenderQueue();
