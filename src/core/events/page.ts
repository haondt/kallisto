import { KallistoAfterEvent, type NoDetail } from "./base.ts";

// Something inside a `k-page` asks it to close its sidebar drawer, which a `k-sidebar` does when an item is chosen.
export class KPageCloseSidebarEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:page:closesidebar";
    constructor(source: Element | null) {
        super(KPageCloseSidebarEvent.type, source, {});
    }
}

declare global {
    interface HTMLElementEventMap {
        [KPageCloseSidebarEvent.type]: KPageCloseSidebarEvent;
    }
}
