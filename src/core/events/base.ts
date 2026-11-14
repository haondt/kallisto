// Base for Kallisto's events. They bubble out of shadow roots, and cancelling one stops what the component does next.
// A subclass fixes its event's name and detail shape, so the dispatching code and the listeners' types can't drift.
// A non-bubbling event reaches only the element it is dispatched on. `detail.source` is the element that dispatched the event, so a listener can tell it apart from one sent by other code.
export type NoDetail = Record<never, never>;
export type EventDetail<Detail> = Detail & { source: Element | null };

export class KallistoEvent<Detail extends object> extends CustomEvent<EventDetail<Detail>> {
    constructor(type: string, source: Element | null, detail: Detail, bubbles = true, cancelable = true) {
        super(type, { detail: { ...detail, source }, bubbles, composed: true, cancelable });
    }
}

// Base for the events that follow a change a component has made. They bubble out of shadow roots, and can't be cancelled.
export class KallistoAfterEvent<Detail extends object> extends KallistoEvent<Detail> {
    constructor(type: string, source: Element | null, detail: Detail, bubbles = true) {
        super(type, source, detail, bubbles, false);
    }
}

// Base for the events that ask a component to do something, and that it answers only when they are sent to it. They
// reach only the element they are dispatched on, unless the sender asks them to bubble, as htmx does.
export class KallistoTriggerEvent<Detail extends object> extends KallistoEvent<Detail> {
    constructor(type: string, source: Element | null, detail: Detail, bubbles = false) {
        super(type, source, detail, bubbles, false);
    }
}
