import { KallistoAfterEvent } from "./base.ts";

// Something inside a `k-page` asks it to close its sidebar drawer, which a `k-sidebar` does when an item is chosen.
export class KPageCloseSidebarEvent extends KallistoAfterEvent<null> {
    static readonly type = "k:page:closesidebar";
    constructor() {
        super(KPageCloseSidebarEvent.type, null);
    }
}

declare global {
    interface HTMLElementEventMap {
        [KPageCloseSidebarEvent.type]: KPageCloseSidebarEvent;
    }
}
