import type { ReactiveController } from "lit";
import { KAfterReadyEvent } from "../events/common.ts";
import type { KallistoElement } from "./element.ts";

const readyReporters = new WeakMap<Element, ReadyReporter>();

/**
 * Fires `k:after:ready` once the host and the Kallisto elements its first render put in its shadow root have rendered.
 * Only a host outside any Kallisto element's shadow root fires it. The nested elements report to the host that rendered
 * them, and say nothing themselves.
 */
export class ReadyReporter implements ReactiveController {
    #host: KallistoElement;
    get #hostReporter() {
        return this.#shadowRootHost && readyReporters.get(this.#shadowRootHost);
    }

    #shadowRootHost: Element | null = null;
    #isAwaitedByShadowRootHost = false;
    #pendingShadowDescendants = 0;
    #hasRendered = false;
    #hasReportedReady = false;

    constructor(host: KallistoElement) {
        this.#host = host;
        readyReporters.set(host, this);
        host.addController(this);
    }

    hostConnected() {
        const root = this.#host.getRootNode();
        const hostComponent = root instanceof ShadowRoot ? root.host : null;
        this.#shadowRootHost = hostComponent && readyReporters.has(hostComponent) ? hostComponent : null;

        const hostReporter = this.#hostReporter;
        if (
            !hostReporter ||
            this.#hasReportedReady ||
            hostReporter.#hasReportedReady ||
            this.#isAwaitedByShadowRootHost
        )
            return;

        this.#isAwaitedByShadowRootHost = true;
        hostReporter.#addPendingShadowDescendant();
        this.#reportReadyIfShadowDescendantsAreReady();
    }

    #addPendingShadowDescendant() {
        this.#pendingShadowDescendants++;
    }
    #removePendingShadowDescendant() {
        this.#pendingShadowDescendants--;
        this.#reportReadyIfShadowDescendantsAreReady();
    }

    hostDisconnected() {
        this.#signalReadyToShadowRootHost();
    }

    /** Call after the host's first render. */
    signalRendered() {
        this.#hasRendered = true;
        this.#reportReadyIfShadowDescendantsAreReady();
    }

    #reportReadyIfShadowDescendantsAreReady() {
        if (
            this.#hasReportedReady ||
            !this.#hasRendered ||
            !this.#host.isConnected ||
            this.#pendingShadowDescendants > 0
        )
            return;
        this.#hasReportedReady = true;
        if (!this.#shadowRootHost) this.#host.dispatchEvent(new KAfterReadyEvent(this.#host));
        else this.#signalReadyToShadowRootHost();
    }

    #signalReadyToShadowRootHost() {
        const hostReporter = this.#hostReporter;
        if (!hostReporter || !this.#isAwaitedByShadowRootHost) return;
        this.#isAwaitedByShadowRootHost = false;
        hostReporter.#removePendingShadowDescendant();
    }
}
