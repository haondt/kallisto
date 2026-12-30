import type { TemplateResult } from "lit";
import type { Color } from "../colors.ts";
import { type ElementReference, resolveElementReferences } from "../dom/element-reference.ts";
import type { FormValue } from "../form/control.ts";
import type { LanguageLocalizedProblem } from "../form/validity.ts";
import type { StatusState } from "../status.ts";
import { KallistoAfterEvent, KallistoEvent, KallistoTriggerEvent, type NoDetail } from "./base.ts";

export const TOGGLE_STATES = { on: "on", off: "off" } as const;
export type ToggleState = (typeof TOGGLE_STATES)[keyof typeof TOGGLE_STATES];

// One control is about to flip something between two states (a section's header, a toggle button). `state` is the state
// it is about to have: `on` is expanded, toggled or railed. `reason` is a free-form string for what asked for it, or
// `null`.
export class KBeforeToggleEvent extends KallistoEvent<{ state: ToggleState; reason: string | null }> {
    static readonly type = "k:before:toggle";
    constructor(source: Element | null, state: ToggleState, reason: string | null = null) {
        super(KBeforeToggleEvent.type, source, { state, reason });
    }
}

// Something was flipped between two states. `state` is its new state. `reason` is a free-form string for what asked for
// it, or `null`.
export class KAfterToggleEvent extends KallistoAfterEvent<{ state: ToggleState; reason: string | null }> {
    static readonly type = "k:after:toggle";
    constructor(source: Element | null, state: ToggleState, reason: string | null = null) {
        super(KAfterToggleEvent.type, source, { state, reason });
    }
}

// Something that turns on and off through separate triggers (a menu, a tooltip) is about to turn on. `reason` is a
// free-form string for what asked for it, or `null`.
export class KBeforeOnEvent extends KallistoEvent<{ reason: string | null }> {
    static readonly type = "k:before:on";
    constructor(source: Element | null, reason: string | null = null) {
        super(KBeforeOnEvent.type, source, { reason });
    }
}

// Something turned on. `reason` is a free-form string for what asked for it, or `null`.
export class KAfterOnEvent extends KallistoAfterEvent<{ reason: string | null }> {
    static readonly type = "k:after:on";
    constructor(source: Element | null, reason: string | null = null) {
        super(KAfterOnEvent.type, source, { reason });
    }
}

// Something is about to turn off. `reason` is a free-form string for what asked for it, or `null`.
export class KBeforeOffEvent extends KallistoEvent<{ reason: string | null }> {
    static readonly type = "k:before:off";
    constructor(source: Element | null, reason: string | null = null) {
        super(KBeforeOffEvent.type, source, { reason });
    }
}

// Something turned off. `reason` is a free-form string for what asked for it, or `null`.
export class KAfterOffEvent extends KallistoAfterEvent<{ reason: string | null }> {
    static readonly type = "k:after:off";
    constructor(source: Element | null, reason: string | null = null) {
        super(KAfterOffEvent.type, source, { reason });
    }
}

// An element rendered for the first time, and has nothing left to update.
export class KAfterReadyEvent extends KallistoAfterEvent<NoDetail> {
    static readonly type = "k:after:ready";
    constructor(source: Element | null) {
        super(KAfterReadyEvent.type, source, {});
    }
}

// Asks something that turns on and off through separate triggers (a menu, a tooltip, a popover) to turn on. It goes through the
// same `k:before:on` and `k:after:on` as any other trigger. `reason` is a free-form string for what asked for it, or
// `null`, which the events carry.
export class KTriggerOnEvent extends KallistoTriggerEvent<{ reason: string | null }> {
    static readonly type = "k:trigger:on";
    constructor(source: Element | null, reason: string | null = null, bubbles = false) {
        super(KTriggerOnEvent.type, source, { reason }, bubbles);
    }
}

// Asks something to turn off, through the same `k:before:off` and `k:after:off` as any other trigger. `reason` is as on
// `k:trigger:on`.
export class KTriggerOffEvent extends KallistoTriggerEvent<{ reason: string | null }> {
    static readonly type = "k:trigger:off";
    constructor(source: Element | null, reason: string | null = null, bubbles = false) {
        super(KTriggerOffEvent.type, source, { reason }, bubbles);
    }
}

// Asks something to turn on if it is off, and off if it is on. `reason` is as on `k:trigger:on`.
export class KTriggerToggleEvent extends KallistoTriggerEvent<{ reason: string | null }> {
    static readonly type = "k:trigger:toggle";
    constructor(source: Element | null, reason: string | null = null, bubbles = false) {
        super(KTriggerToggleEvent.type, source, { reason }, bubbles);
    }
}

export type SelectState = "active" | "inactive";

// Something in a list (a sidebar item, a tab, a menu item) was picked. `state` is the state it is about to have.
export class KBeforeSelectEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{
    item: Item;
    state: SelectState;
}> {
    static readonly type = "k:before:select";
    constructor(source: Element | null, item: Item, state: SelectState) {
        super(KBeforeSelectEvent.type, source, { item, state });
    }
}

// Something in a list was picked, and now has `state`.
export class KAfterSelectEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{
    item: Item;
    state: SelectState;
}> {
    static readonly type = "k:after:select";
    constructor(source: Element | null, item: Item, state: SelectState) {
        super(KAfterSelectEvent.type, source, { item, state });
    }
}

// Asks a list (a `k-tabs`) to pick `item`, through the same `k:before:select` and `k:after:select` as any other input. `item`
// is an element, an extended selector evaluated from the list, or an array of either. `state` is `"active"` when left out.
export class KTriggerSelectEvent extends KallistoTriggerEvent<{
    item: ElementReference;
    state?: SelectState;
}> {
    static readonly type = "k:trigger:select";
    constructor(source: Element | null, item: ElementReference, state?: SelectState, bubbles = false) {
        super(KTriggerSelectEvent.type, source, { item, state }, bubbles);
    }
}

export function resolveTriggerSelectItem(event: KTriggerSelectEvent, origin: Element) {
    event.detail.item = resolveElementReferences(origin, event.detail.item);
}

// Something is about to remove itself (a chip). Cancel it to keep it.
export class KBeforeDeleteEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{ item: Item }> {
    static readonly type = "k:before:delete";
    constructor(source: Element | null, item: Item) {
        super(KBeforeDeleteEvent.type, source, { item });
    }
}

// Something removed itself (a chip). It has left the document, so this fires on the element it was in, with the removed
// element as `item`.
export class KAfterDeleteEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{ item: Item }> {
    static readonly type = "k:after:delete";
    constructor(source: Element | null, item: Item) {
        super(KAfterDeleteEvent.type, source, { item });
    }
}

export const SORT_DIRECTIONS = { ascending: "ascending", descending: "descending" } as const;
export type SortDirection = (typeof SORT_DIRECTIONS)[keyof typeof SORT_DIRECTIONS];

// A sortable header is about to change its sort. `direction` is the state it is about to have, `null` for unsorted.
export class KBeforeSortEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{
    item: Item;
    direction: SortDirection | null;
}> {
    static readonly type = "k:before:sort";
    constructor(source: Element | null, item: Item, direction: SortDirection | null) {
        super(KBeforeSortEvent.type, source, { item, direction });
    }
}

// A sortable header changed its sort. `direction` is its new state, `null` for unsorted.
export class KAfterSortEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{
    item: Item;
    direction: SortDirection | null;
}> {
    static readonly type = "k:after:sort";
    constructor(source: Element | null, item: Item, direction: SortDirection | null) {
        super(KAfterSortEvent.type, source, { item, direction });
    }
}

// Asks a table to sort by the header `item`, through the same `k:before:sort` and `k:after:sort` as any other input. `item`
// is an element, an extended selector evaluated from the table, or an array of either, of which the first header is used.
// `direction` is `"ascending"` when left out and `null` for unsorted. Nothing happens when the header already has it.
export class KTriggerSortEvent extends KallistoTriggerEvent<{
    item: ElementReference;
    direction?: SortDirection | null;
}> {
    static readonly type = "k:trigger:sort";
    constructor(source: Element | null, item: ElementReference, direction?: SortDirection | null, bubbles = false) {
        super(KTriggerSortEvent.type, source, { item, direction }, bubbles);
    }
}

// The user typed in a searchable thing, or opened it. `query` is what is typed, so the page can supply matching options.
// Cancel it to supply them.
export class KBeforeSearchEvent extends KallistoEvent<{ query: string }> {
    static readonly type = "k:before:search";
    constructor(source: Element | null, query: string) {
        super(KBeforeSearchEvent.type, source, { query });
    }
}

// A control's problems changed: it validated on blur, focus or input, dropped or got an `error`, or the browser's own
// validity check (a submit) found it invalid. `reportedProblems` are what it now shows, none when it shows nothing, `valid`
// is its actual validity, and `requestsFocus` asks a form to focus it: the browser's check found it invalid, or a new
// `error` arrived.
export class KAfterValidateEvent extends KallistoAfterEvent<{
    valid: boolean;
    reportedProblems: LanguageLocalizedProblem[];
    requestsFocus: boolean;
}> {
    static readonly type = "k:after:validate";
    constructor(
        source: Element | null,
        valid: boolean,
        reportedProblems: LanguageLocalizedProblem[],
        requestsFocus = false,
    ) {
        super(KAfterValidateEvent.type, source, { valid, reportedProblems, requestsFocus });
    }
}

/**
 * What a control says about its current value, its note: text, or markup. Markup comes with a `key` that changes whenever the
 * markup would, since two templates can't be compared. Text is its own key.
 */
export type ControlNote = string | { key: string; template: TemplateResult };

// A control's note changed: it reports what it says about its current value, such as what a cron expression means. A
// control with nothing to say reports an empty `note`. It can't be cancelled.
export class KControlNoteEvent extends KallistoAfterEvent<{ note: ControlNote }> {
    static readonly type = "k:control:note";
    constructor(source: Element | null, note: ControlNote) {
        super(KControlNoteEvent.type, source, { note });
    }
}

// The state a `k-status` or a control is asked to show. Everything is optional. A field that is left out or `null`
// stays as it was, and `""` clears it.
export type RequestedStatus = {
    state?: StatusState | null;
    color?: Color | "" | null;
    message?: string | null;
};

// Asks a `k-status` or a control to show a state, through `k:before:status`.
export class KTriggerStatusEvent extends KallistoTriggerEvent<RequestedStatus> {
    static readonly type = "k:trigger:status";
    constructor(source: Element | null, detail: RequestedStatus, bubbles = false) {
        super(KTriggerStatusEvent.type, source, detail, bubbles);
    }
}

// A `k-status` or a control is about to show the state a `k:trigger:status` asked for.
export class KBeforeStatusEvent extends KallistoEvent<RequestedStatus> {
    static readonly type = "k:before:status";
    constructor(source: Element | null, detail: RequestedStatus) {
        super(KBeforeStatusEvent.type, source, detail);
    }
}

// What a `k-status` or a control shows, once a `k:trigger:status` has changed it. `color` is `null` when the state's own
// color is used.
export type ShownStatus = { state: StatusState; color: Color | null; message: string };

// A `k-status` or a control changed what it shows. It reports the status it now shows, not the one that was asked for.
export class KAfterStatusEvent extends KallistoAfterEvent<ShownStatus> {
    static readonly type = "k:after:status";
    constructor(source: Element | null, detail: ShownStatus) {
        super(KAfterStatusEvent.type, source, detail);
    }
}

// Content inside a `k-custom-control` has a new value for the control to submit. `detail.value` is the value, and `null`
// submits nothing. The control handles it and stops it there. It can't be cancelled.
export class KAfterValueEvent extends KallistoAfterEvent<{ value: FormValue }> {
    static readonly type = "k:after:value";
    constructor(source: Element | null, value: FormValue, bubbles = true) {
        super(KAfterValueEvent.type, source, { value }, bubbles);
    }
}

declare global {
    interface HTMLElementEventMap {
        [KBeforeSelectEvent.type]: KBeforeSelectEvent;
        [KAfterSelectEvent.type]: KAfterSelectEvent;
        [KTriggerSelectEvent.type]: KTriggerSelectEvent;
        [KBeforeToggleEvent.type]: KBeforeToggleEvent;
        [KAfterToggleEvent.type]: KAfterToggleEvent;
        [KBeforeDeleteEvent.type]: KBeforeDeleteEvent;
        [KAfterDeleteEvent.type]: KAfterDeleteEvent;
        [KBeforeSortEvent.type]: KBeforeSortEvent;
        [KAfterSortEvent.type]: KAfterSortEvent;
        [KTriggerSortEvent.type]: KTriggerSortEvent;
        [KBeforeSearchEvent.type]: KBeforeSearchEvent;
        [KAfterValidateEvent.type]: KAfterValidateEvent;
        [KControlNoteEvent.type]: KControlNoteEvent;
        [KAfterStatusEvent.type]: KAfterStatusEvent;
        [KTriggerStatusEvent.type]: KTriggerStatusEvent;
        [KBeforeStatusEvent.type]: KBeforeStatusEvent;
        [KAfterValueEvent.type]: KAfterValueEvent;
        [KTriggerOnEvent.type]: KTriggerOnEvent;
        [KTriggerOffEvent.type]: KTriggerOffEvent;
        [KTriggerToggleEvent.type]: KTriggerToggleEvent;
        [KBeforeOnEvent.type]: KBeforeOnEvent;
        [KAfterOnEvent.type]: KAfterOnEvent;
        [KBeforeOffEvent.type]: KBeforeOffEvent;
        [KAfterOffEvent.type]: KAfterOffEvent;
        [KAfterReadyEvent.type]: KAfterReadyEvent;
    }
}
