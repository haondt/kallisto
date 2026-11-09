import { KallistoAfterEvent } from "./base.ts";

// Something in a `k-sidebar` declares that it is active.
export class KSidebarActivatedEvent extends KallistoAfterEvent<{ id: string }> {
    static readonly type = "k:sidebar:activated";
    constructor(id: string) {
        super(KSidebarActivatedEvent.type, { id });
    }
}

// Something in a `k-sidebar` declares that it has been selected.
export class KSidebarSelectEvent extends KallistoAfterEvent<null> {
    static readonly type = "k:sidebar:select";
    constructor() {
        super(KSidebarSelectEvent.type, null);
    }
}

declare global {
    interface HTMLElementEventMap {
        [KSidebarSelectEvent.type]: KSidebarSelectEvent;
        [KSidebarActivatedEvent.type]: KSidebarActivatedEvent;
    }
}
