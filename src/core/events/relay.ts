import type { KallistoElement } from "../base/element.ts";

/** The class of an event, which names the events to relay by its `type`. */
type EventClass = { readonly type: string };

/** Sends the events of the given types that reach `host` on to another element, which answers them. */
export class EventRelay {
    constructor(
        host: KallistoElement,
        options: {
            /** The element the events go to. */
            getRecipient: () => Element | null;
            /** The events to relay, as classes or as type names. */
            events: readonly (string | EventClass)[];
        },
    ) {
        for (const event of options.events)
            host.addDirectEventListener(typeof event === "string" ? event : event.type, (e) => {
                // The event sent on is composed, so the host hears it too, as itself. Only the one sent to the host is relayed.
                if (e.composedPath()[0] !== host) return;
                options.getRecipient()?.dispatchEvent(copyEvent(e, host));
            });
    }
}

/** The same event as a new one from `source`, with the original's `detail`, and one that doesn't bubble. */
function copyEvent(e: Event, source: Element) {
    const init = { bubbles: false, composed: e.composed, cancelable: e.cancelable };
    return e instanceof CustomEvent
        ? new CustomEvent(e.type, { ...init, detail: { ...e.detail, source } })
        : new Event(e.type, init);
}
