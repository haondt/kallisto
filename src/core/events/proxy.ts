import type { KallistoElement } from "../base/element.ts";

/** The class of an event, which names the events to proxy by its `type`. */
type EventClass = { readonly type: string; readonly prototype: Event };
type EventEntries = readonly (string | EventClass)[];
type EventOf<Entry> = Entry extends EventClass ? Entry["prototype"] : Event;

interface ProxiedEvents<Entries extends EventEntries> {
    /** The events to proxy, as classes or as type names. */
    events: Entries;
    /** Runs on the host's copy of the event, just before it is sent. The copy's `source` is the host. */
    beforeSend?: (copy: EventOf<Entries[number]>) => void;
}

interface ProxiedSourceEvents<Entries extends EventEntries> extends ProxiedEvents<Entries> {
    /** The element the events come from, in place of the top-level `getSource`. */
    getSource?: () => Element | null;
}

export interface ProxyEventsOptions<
    Before extends EventEntries = EventEntries,
    After extends EventEntries = EventEntries,
    Trigger extends EventEntries = EventEntries,
> {
    /** The element inside the host that the events come from and go to. */
    getSource: () => Element | null;
    /**
     * The source's request events. The host asks as itself in their place, and the source's is cancelled if the host's is.
     * `afterSend` runs once the host has asked, and `shouldProceed` is its answer.
     */
    before?: ProxiedSourceEvents<Before> & {
        afterSend?: (event: EventOf<Before[number]>, shouldProceed: boolean) => void;
    };
    /** The source's change events. The host sends them again as itself. */
    after?: ProxiedSourceEvents<After> & { afterSend?: (event: EventOf<After[number]>) => void };
    /**
     * The commands sent to the host. They go on to the source, which answers them. The source can be a promise, for one
     * that is made when the first command arrives.
     */
    trigger?: ProxiedEvents<Trigger> & {
        getSource?: () => Element | null | Promise<Element | null>;
        afterSend?: (event: EventOf<Trigger[number]>) => void;
    };
}

/**
 * Makes an element inside the host answer for it: the source's events are stopped and sent again as the host's, and the
 * commands sent to the host go on to the source. Listeners outside see only the host's events.
 */
export class ProxyEvents<
    Before extends EventEntries = EventEntries,
    After extends EventEntries = EventEntries,
    Trigger extends EventEntries = EventEntries,
> {
    constructor(
        host: KallistoElement,
        { getSource, before, after, trigger }: ProxyEventsOptions<Before, After, Trigger>,
    ) {
        for (const type of eventTypes(before?.events))
            host.addEventListener(type, (e) => {
                if (e.composedPath()[0] !== (before?.getSource ?? getSource)()) return;
                e.stopImmediatePropagation();
                const copy = copyEvent(e, host, e.bubbles);
                before?.beforeSend?.(copy as EventOf<Before[number]>);
                const shouldProceed = host.shouldProceed(copy);
                before?.afterSend?.(e as EventOf<Before[number]>, shouldProceed);
                if (!shouldProceed) e.preventDefault();
            });
        for (const type of eventTypes(after?.events))
            host.addEventListener(type, (e) => {
                if (e.composedPath()[0] !== (after?.getSource ?? getSource)()) return;
                e.stopImmediatePropagation();
                const copy = copyEvent(e, host, e.bubbles);
                after?.beforeSend?.(copy as EventOf<After[number]>);
                host.dispatchEvent(copy);
                after?.afterSend?.(e as EventOf<After[number]>);
            });
        for (const type of eventTypes(trigger?.events))
            host.addDirectEventListener(type, (e) => {
                // The event sent on is composed, so the host hears it too, as itself. Only the one sent to the host is proxied.
                if (e.composedPath()[0] !== host) return;
                const copy = copyEvent(e, host, false);
                trigger?.beforeSend?.(copy as EventOf<Trigger[number]>);
                function send(source: Element | null) {
                    source?.dispatchEvent(copy);
                    trigger?.afterSend?.(e as EventOf<Trigger[number]>);
                }
                const source = (trigger?.getSource ?? getSource)();
                if (source instanceof Promise) void source.then(send);
                else send(source);
            });
    }
}

function eventTypes(events: EventEntries = []) {
    return events.map((event) => (typeof event === "string" ? event : event.type));
}

/** The same event as a new one from `source`, with the original's `detail`. */
function copyEvent(e: Event, source: Element, bubbles: boolean) {
    const init = { bubbles, composed: e.composed, cancelable: e.cancelable };
    return e instanceof CustomEvent
        ? new CustomEvent(e.type, { ...init, detail: { ...e.detail, source } })
        : new Event(e.type, init);
}
