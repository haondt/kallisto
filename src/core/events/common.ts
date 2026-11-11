import type { TemplateResult } from "lit";
import type { FormValue } from "../form/control.ts";
import type { LanguageLocalizedProblem } from "../form/validity.ts";
import { KallistoAfterEvent, KallistoEvent } from "./base.ts";

export const TOGGLE_STATES = { on: "on", off: "off" } as const;
export type ToggleState = (typeof TOGGLE_STATES)[keyof typeof TOGGLE_STATES];

// One control is about to flip something between two states (a section's header, a toggle button). `state` is the state
// it is about to have: `on` is expanded, toggled or railed.
export class KBeforeToggleEvent extends KallistoEvent<{ state: ToggleState }> {
    static readonly type = "k:before:toggle";
    constructor(state: ToggleState) {
        super(KBeforeToggleEvent.type, { state });
    }
}

// Something was flipped between two states. `state` is its new state.
export class KAfterToggleEvent extends KallistoAfterEvent<{ state: ToggleState }> {
    static readonly type = "k:after:toggle";
    constructor(state: ToggleState) {
        super(KAfterToggleEvent.type, { state });
    }
}

// Something that turns on and off through separate triggers (a menu, a tooltip) is about to turn on.
export class KBeforeOnEvent extends KallistoEvent<null> {
    static readonly type = "k:before:on";
    constructor() {
        super(KBeforeOnEvent.type, null);
    }
}

// Something turned on.
export class KAfterOnEvent extends KallistoAfterEvent<null> {
    static readonly type = "k:after:on";
    constructor() {
        super(KAfterOnEvent.type, null);
    }
}

// Something is about to turn off. `reason` is a free-form string for what asked for it, or `null`.
export class KBeforeOffEvent extends KallistoEvent<{ reason: string | null }> {
    static readonly type = "k:before:off";
    constructor(reason: string | null = null) {
        super(KBeforeOffEvent.type, { reason });
    }
}

// Something turned off. `reason` is a free-form string for what asked for it, or `null`.
export class KAfterOffEvent extends KallistoAfterEvent<{ reason: string | null }> {
    static readonly type = "k:after:off";
    constructor(reason: string | null = null) {
        super(KAfterOffEvent.type, { reason });
    }
}

export type SelectState = "active" | "inactive";

// Something in a list (a sidebar item, a tab, a menu item) was picked. `desiredState` is the state it is about to have.
export class KBeforeSelectEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{
    item: Item;
    desiredState: SelectState;
}> {
    static readonly type = "k:before:select";
    constructor(item: Item, desiredState: SelectState) {
        super(KBeforeSelectEvent.type, { item, desiredState });
    }
}

// Something in a list was picked, and now has `state`.
export class KAfterSelectEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{
    item: Item;
    state: SelectState;
}> {
    static readonly type = "k:after:select";
    constructor(item: Item, state: SelectState) {
        super(KAfterSelectEvent.type, { item, state });
    }
}

// Something is about to remove itself (a chip). Cancel it to keep it.
export class KBeforeDeleteEvent<Item extends HTMLElement = HTMLElement> extends KallistoEvent<{ item: Item }> {
    static readonly type = "k:before:delete";
    constructor(item: Item) {
        super(KBeforeDeleteEvent.type, { item });
    }
}

// Something removed itself (a chip). It has left the document, so this fires on the element it was in, with the removed
// element as `item`.
export class KAfterDeleteEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{ item: Item }> {
    static readonly type = "k:after:delete";
    constructor(item: Item) {
        super(KAfterDeleteEvent.type, { item });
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
    constructor(item: Item, direction: SortDirection | null) {
        super(KBeforeSortEvent.type, { item, direction });
    }
}

// A sortable header changed its sort. `direction` is its new state, `null` for unsorted.
export class KAfterSortEvent<Item extends HTMLElement = HTMLElement> extends KallistoAfterEvent<{
    item: Item;
    direction: SortDirection | null;
}> {
    static readonly type = "k:after:sort";
    constructor(item: Item, direction: SortDirection | null) {
        super(KAfterSortEvent.type, { item, direction });
    }
}

// The user typed in a searchable thing, or opened it. `query` is what is typed, so the page can supply matching options.
export class KSearchEvent extends KallistoEvent<{ query: string }> {
    static readonly type = "k:search";
    constructor(query: string) {
        super(KSearchEvent.type, { query });
    }
}

// A control's problems changed: it validated on blur, focus or input, dropped or got an `error`, or the browser's own
// validity check (a submit) found it invalid. `reportedProblems` are what it now shows, none when it shows nothing, `valid`
// is its actual validity, and `requestsFocus` asks a form to focus it: the browser's check found it invalid, or a new
// `error` arrived.
export class KValidateEvent extends KallistoEvent<{
    valid: boolean;
    reportedProblems: LanguageLocalizedProblem[];
    requestsFocus: boolean;
}> {
    static readonly type = "k:validate";
    constructor(valid: boolean, reportedProblems: LanguageLocalizedProblem[], requestsFocus = false) {
        super(KValidateEvent.type, { valid, reportedProblems, requestsFocus });
    }
}

/**
 * What a control says about its current value: text, or markup. Markup comes with a `key` that changes whenever the
 * markup would, since two templates can't be compared. Text is its own key.
 */
export type ControlStatus = string | { key: string; template: TemplateResult };

// A control's status changed: what it says about its current value, such as what a cron expression means. `status` is
// `null` when it has nothing to say, which clears what the field was showing.
export class KStatusEvent extends KallistoEvent<{ status: ControlStatus | null }> {
    static readonly type = "k:status";
    constructor(status: ControlStatus | null) {
        super(KStatusEvent.type, { status });
    }
}

// Content inside a `k-custom-control` has a new value for the control to submit. `detail` is the value, and `null` submits
// nothing. The control handles it and stops it there.
export class KValueEvent extends KallistoAfterEvent<FormValue> {
    static readonly type = "k:value";
    constructor(value: FormValue) {
        super(KValueEvent.type, value);
    }
}

declare global {
    interface HTMLElementEventMap {
        [KBeforeSelectEvent.type]: KBeforeSelectEvent;
        [KAfterSelectEvent.type]: KAfterSelectEvent;
        [KBeforeToggleEvent.type]: KBeforeToggleEvent;
        [KAfterToggleEvent.type]: KAfterToggleEvent;
        [KBeforeDeleteEvent.type]: KBeforeDeleteEvent;
        [KAfterDeleteEvent.type]: KAfterDeleteEvent;
        [KBeforeSortEvent.type]: KBeforeSortEvent;
        [KAfterSortEvent.type]: KAfterSortEvent;
        [KSearchEvent.type]: KSearchEvent;
        [KValidateEvent.type]: KValidateEvent;
        [KStatusEvent.type]: KStatusEvent;
        [KValueEvent.type]: KValueEvent;
        [KBeforeOnEvent.type]: KBeforeOnEvent;
        [KAfterOnEvent.type]: KAfterOnEvent;
        [KBeforeOffEvent.type]: KBeforeOffEvent;
        [KAfterOffEvent.type]: KAfterOffEvent;
    }
}
