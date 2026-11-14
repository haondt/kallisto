// Base for Kallisto's events. They bubble out of shadow roots, and cancelling one stops what the component does next.
// A subclass fixes its event's name and detail shape, so the dispatching code and the listeners' types can't drift.
// A non-bubbling event reaches only the element it is dispatched on. `detail.source` is the element that dispatched the event, so a listener can tell it apart from one sent by other code.
export type NoDetail = Record<never, never>;
export type EventDetail<Detail> = Detail & { source: Element | null };

export class KallistoEvent<Detail extends object> extends CustomEvent<EventDetail<Detail>> {
    constructor(type: string, source: Element | null, detail: Detail, bubbles = true) {
        super(type, { detail: { ...detail, source }, bubbles, composed: true, cancelable: true });
    }
}

// Base for the events that follow a change a component has made. They bubble out of shadow roots, and can't be cancelled.
export class KallistoAfterEvent<Detail extends object> extends CustomEvent<EventDetail<Detail>> {
    constructor(type: string, source: Element | null, detail: Detail, bubbles = true) {
        super(type, { detail: { ...detail, source }, bubbles, composed: true });
    }
}
