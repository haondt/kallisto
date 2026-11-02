import type { LanguageLocalizedProblem } from "./form/validity.ts";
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

// A control's status changed: what it says about its current value, such as what a cron expression means. `status` is
// empty when it has nothing to say, which clears what the field was showing.
export class KStatusEvent extends KallistoEvent<{ status: string }> {
    static readonly type = "k:status";
    constructor(status: string) {
        super(KStatusEvent.type, { status });
    }
}

declare global {
    interface HTMLElementEventMap {
        [KSelectEvent.type]: KSelectEvent;
        [KToggleEvent.type]: KToggleEvent;
        [KDeleteEvent.type]: KDeleteEvent;
        [KSearchEvent.type]: KSearchEvent;
        [KValidateEvent.type]: KValidateEvent;
        [KStatusEvent.type]: KStatusEvent;
    }
}
