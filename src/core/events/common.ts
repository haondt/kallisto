import type { TemplateResult } from "lit";
import type { FormValue } from "../form/control.ts";
import type { LanguageLocalizedProblem } from "../form/validity.ts";
import { KallistoAfterEvent, KallistoEvent } from "./base.ts";

// A collapsible thing is about to open or close. `collapsed` is the state it is about to have.
export class KBeforeToggleEvent extends KallistoEvent<{ collapsed: boolean }> {
    static readonly type = "k:before:toggle";
    constructor(collapsed: boolean) {
        super(KBeforeToggleEvent.type, { collapsed });
    }
}

// A collapsible thing opened or closed. `collapsed` is its new state.
export class KAfterToggleEvent extends KallistoAfterEvent<{ collapsed: boolean }> {
    static readonly type = "k:after:toggle";
    constructor(collapsed: boolean) {
        super(KAfterToggleEvent.type, { collapsed });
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

// A popover closed itself because something scrolled (`closeonscroll`). Its owner follows by closing too.
export class KPopoverClosedOnScrollEvent extends KallistoAfterEvent<null> {
    static readonly type = "k:popover:closedonscroll";
    constructor() {
        super(KPopoverClosedOnScrollEvent.type, null);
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
        [KPopoverClosedOnScrollEvent.type]: KPopoverClosedOnScrollEvent;
    }
}
