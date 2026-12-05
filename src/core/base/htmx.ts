/** Something that re-resolves what it found elsewhere in the document after an htmx swap. */
export interface HtmxSwapListener {
    hostSwapCompleted(): void;
}

export function isHtmxSwapListener(candidate: object): candidate is HtmxSwapListener {
    return "hostSwapCompleted" in candidate;
}
