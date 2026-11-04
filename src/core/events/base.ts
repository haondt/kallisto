// Base for Kallisto's events. They bubble out of shadow roots, and cancelling one stops what the component does next.
// A subclass fixes its event's name and detail shape, so the dispatching code and the listeners' types can't drift.
export class KallistoEvent<Detail> extends CustomEvent<Detail> {
    constructor(type: string, detail: Detail) {
        super(type, { detail, bubbles: true, composed: true, cancelable: true });
    }
}

// Base for the events that follow a change a component has made. They bubble out of shadow roots, and can't be cancelled.
export class KallistoAfterEvent<Detail> extends CustomEvent<Detail> {
    constructor(type: string, detail: Detail) {
        super(type, { detail, bubbles: true, composed: true });
    }
}
