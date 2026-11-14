import { KallistoAfterEvent, type NoDetail } from "./base.ts";

// Something in a `k-sidebar` declares that it is active.
export class KSidebarActivatedEvent extends KallistoAfterEvent<{ id: string }> {
    static readonly type = "k:sidebar:activated";
    constructor(source: Element | null, id: string) {
        super(KSidebarActivatedEvent.type, source, { id });
    }
}

// Something in a `k-sidebar` declares that it has been selected.
export class KSidebarSelectEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:sidebar:select";
    constructor(source: Element | null) {
        super(KSidebarSelectEvent.type, source, {});
    }
}

declare global {
    interface HTMLElementEventMap {
        [KSidebarSelectEvent.type]: KSidebarSelectEvent;
        [KSidebarActivatedEvent.type]: KSidebarActivatedEvent;
    }
}
