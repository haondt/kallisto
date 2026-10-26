// Base for Kallisto's events. They bubble out of shadow roots, and cancelling one stops what the component does next.
// A subclass fixes its event's name and detail shape, so the dispatching code and the listeners' types can't drift.
export class KallistoEvent<Detail> extends CustomEvent<Detail> {
    constructor(type: string, detail: Detail) {
        super(type, { detail, bubbles: true, composed: true, cancelable: true });
    }
}

// A collapsible thing is about to open or close. `collapsed` is the state it is about to have.
export class KToggleEvent extends KallistoEvent<{ collapsed: boolean }> {
    static readonly type = "k:toggle";
    constructor(collapsed: boolean) {
        super(KToggleEvent.type, { collapsed });
    }
}

// Something in a list (a sidebar item, a tab) was picked. `active` is the state it is about to have.
export class KSelectEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{
    item: Item;
    active: boolean;
}> {
    static readonly type = "k:select";
    constructor(item: Item, active: boolean) {
        super(KSelectEvent.type, { item, active });
    }
}

// Something is about to remove itself (a chip). Cancel it to keep it.
export class KDeleteEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{ item: Item }> {
    static readonly type = "k:delete";
    constructor(item: Item) {
        super(KDeleteEvent.type, { item });
    }
}

declare global {
    interface HTMLElementEventMap {
        [KSelectEvent.type]: KSelectEvent;
        [KToggleEvent.type]: KToggleEvent;
        [KDeleteEvent.type]: KDeleteEvent;
    }
}
