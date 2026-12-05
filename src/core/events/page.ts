import { KallistoAfterEvent, type NoDetail } from "./base.ts";

// Something inside a `k-page` asks it to close its sidebar drawer, which a `k-sidebar` does when an item is chosen.
export class KPageCloseSidebarEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:page:closesidebar";
    constructor(source: Element | null) {
        super(KPageCloseSidebarEvent.type, source, {});
    }
}

// Something inside a `k-page` asks it to narrow its sidebar to a rail, which the page's own button and a `k-sidebar` that
// was railed do.
export class KPageRailSidebarEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:page:railsidebar";
    constructor(source: Element | null) {
        super(KPageRailSidebarEvent.type, source, {});
    }
}

// Something inside a `k-page` asks it to widen its sidebar again.
export class KPageUnrailSidebarEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:page:unrailsidebar";
    constructor(source: Element | null) {
        super(KPageUnrailSidebarEvent.type, source, {});
    }
}

declare global {
    interface HTMLElementEventMap {
        [KPageCloseSidebarEvent.type]: KPageCloseSidebarEvent;
        [KPageRailSidebarEvent.type]: KPageRailSidebarEvent;
        [KPageUnrailSidebarEvent.type]: KPageUnrailSidebarEvent;
    }
}
