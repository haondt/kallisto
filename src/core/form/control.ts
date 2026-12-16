import { html, nothing, type TemplateResult } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { KallistoElement } from "../base/element.ts";
import { property } from "../base/property.ts";
import {
    type ControlNote,
    KAfterStatusEvent,
    KAfterValidateEvent,
    KBeforeStatusEvent,
    KControlNoteEvent,
    KTriggerStatusEvent,
} from "../events/common.ts";
import { ProxyEvents } from "../events/proxy.ts";
import { LanguageController } from "../i18n/controller.ts";
import { t } from "../i18n/index.ts";
import { ElementObservers } from "../observe.ts";
import {
    CONTROL_STATUS_SLOTS,
    K_STATUS,
    STATUS_CLASS,
    STATUS_SLOTS,
    type StatusColor,
    type StatusState,
} from "../status.ts";
import type { FormAssociated, ReportsProblems } from "./contracts.ts";
import { CONTROL_STATES } from "./control-states.ts";
import { formStyles } from "./styles.ts";
import { type Trigger, validationTriggerMatches } from "./triggers.ts";
import type { LanguageLocalizedProblem, Problem } from "./validity.ts";

const VALIDATION_SETTINGS = {
    validateOn: { attribute: "validateon", fallback: "valid:blur input" },
    clearValidationOn: { attribute: "clearvalidationon", fallback: "none" },
} as const;

// The key of a control with no note.
const EMPTY_NOTE_KEY = "";

/** The control's `error`, and whether a change to it is reported. */
interface FormControlError {
    message: string;
    reportChanges: boolean;
}

/** What a control submits. */
export type FormValue = File | string | FormData | null;

/**
 * The base of Kallisto's form controls.
 */
export abstract class KallistoFormControl extends KallistoElement implements FormAssociated, ReportsProblems {
    static override styles = formStyles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };
    static readonly formAssociated = true;
    /** The attributes that give the control's default state: a change to one applies until the user touches the control. */
    static readonly defaultAttributes: readonly string[] = [];

    @property({ reflect: true }) accessor name = "";
    @property({ type: Boolean, reflect: true }) accessor required = false;
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    /** Shows a symbol for the state of the control, such as `loading` or `danger`. Slotted `status` content shows in place of it. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor status: StatusState = "";
    /** A color name, in place of the status's color. */
    @property({ reflect: true, attribute: "status:color", emptyMeansOmitted: true })
    accessor statusColor: StatusColor | null = null;
    /** Shows in a tooltip over the status symbol. Slotted `status:message` content shows in place of it. */
    @property({ attribute: "status:message" }) accessor statusMessage = "";
    // An error from outside, such as a server's. A write through here is the page's own.
    @property()
    set error(value: string) {
        this.#setError({ message: value, reportChanges: true });
    }
    get error() {
        return this.#error.message;
    }

    #elementObservers = new ElementObservers(this);
    // Whether the control has had a status to show, and so has a `k-status`, which it keeps once it has one.
    #hasRenderedStatus = false;
    #observedStatus: HTMLElement | null = null;
    // Whether the user has changed the control since it loaded or was reset.
    #touched = false;
    // Live list of problems with the control
    #problems: LanguageLocalizedProblem[] = [];
    // What the control last emitted as its visible list of problems
    #reportedProblems: LanguageLocalizedProblem[] = [];
    #error: FormControlError = { message: "", reportChanges: true };
    // What the control last told its field its note was
    #reportedNote = EMPTY_NOTE_KEY;

    /** The element a user focuses, which the validation message points at and which the ARIA attributes go on. */
    protected abstract get anchorElement(): HTMLElement | null;
    /** Everything wrong with the current value, most important first. */
    protected abstract check(): Problem[];
    protected abstract get formValue(): FormValue;
    protected abstract resetValue(): void;
    protected abstract renderControl(): TemplateResult;
    /** What the control says about its current value, such as what a cron expression means. `null` if nothing. */
    protected getNote(): ControlNote | null {
        return null;
    }

    get form() {
        return this.elementInternals.form;
    }

    /** Whether the user has changed the control since it loaded or was reset. */
    protected get touched() {
        return this.#touched;
    }

    override attributeChangedCallback(name: string, old: string | null, value: string | null) {
        const { defaultAttributes } = this.constructor as typeof KallistoFormControl;
        if (this.#touched && defaultAttributes.includes(name)) return;
        super.attributeChangedCallback(name, old, value);
    }
    /** Everything wrong with the current value, most important first, with the messages in the page's language. */
    get problems() {
        return [...this.#problems];
    }
    /** The problems the control is showing, or has told its field to show. */
    get reportedProblems() {
        return [...this.#reportedProblems];
    }
    /** What the control says about its current value, for the field around it to show. `null` if nothing. */
    get note() {
        return this.getNote() || null;
    }
    /** Whether or not the control participates in form validation */
    get willValidate() {
        return this.elementInternals.willValidate;
    }
    /** Called by htmx */
    reportValidity() {
        this.#syncValidity();
        return this.elementInternals.reportValidity();
    }

    constructor() {
        super();
        new LanguageController(this, () => {
            this.requestUpdate();
            this.#syncValidity();
        });
        this.#elementObservers.observeHostMutations({ childList: true });
        new ProxyEvents(this, {
            getSource: () => this.statusTarget,
            before: { events: [KBeforeStatusEvent] },
            after: { events: [KAfterStatusEvent] },
            trigger: {
                events: [KTriggerStatusEvent],
                getSource: () => this.statusTarget ?? this.#renderStatusTarget(),
            },
        });
        // sent by the control (#elementInternals) when one of the following occurs:
        // form is submitted
        // form.reportValidity() / this.reportValidity() / #elementInternals.reportValidity()
        // We catch it, and publish all the problems with the control as a k:after:validate event.
        this.addEventListener("invalid", (e) => {
            e.preventDefault();
            this.#report(this.#problems, true);
        });
        this.addEventListener("input", () => this.#validationTriggerHandler("input"));
        for (const type of ["input", "change"]) this.addEventListener(type, () => (this.#touched = true));
        this.addEventListener("focusin", () => this.#validationTriggerHandler("focus"));
        this.addEventListener("focusout", () => this.#validationTriggerHandler("blur"));
    }

    /** Custom states for `:state()`, where the browser has them. */
    protected get states() {
        return this.elementInternals.states;
    }

    #tryGetAttributeFromAncestor(attribute: string, fallback: string): string {
        return this.closest(`[${attribute}]`)?.getAttribute(attribute) ?? fallback;
    }

    // Report the given problems via k:after:validate event
    #report(problems: LanguageLocalizedProblem[], requestsFocus = false) {
        this.#reportedProblems = problems;
        // `:user-invalid` doesn't apply to custom elements, and the error styling follows what the control shows.
        if (problems.length) this.elementInternals.states?.add(CONTROL_STATES.reporting);
        else this.elementInternals.states?.delete(CONTROL_STATES.reporting);
        this.dispatchEvent(new KAfterValidateEvent(this, this.#problems.length === 0, problems, requestsFocus));
    }

    async #validationTriggerHandler(trigger: Trigger) {
        // A control inside another control's shadow root is part of it, and the outer control answers for the events.
        const root = this.getRootNode();
        if (root instanceof ShadowRoot && root.host instanceof KallistoFormControl) return;

        const hasReportedProblems = this.#reportedProblems.length > 0;
        const shouldClear = validationTriggerMatches(
            this.#tryGetAttributeFromAncestor(
                VALIDATION_SETTINGS.clearValidationOn.attribute,
                VALIDATION_SETTINGS.clearValidationOn.fallback,
            ),
            trigger,
            hasReportedProblems,
        );
        const shouldValidate = validationTriggerMatches(
            this.#tryGetAttributeFromAncestor(
                VALIDATION_SETTINGS.validateOn.attribute,
                VALIDATION_SETTINGS.validateOn.fallback,
            ),
            trigger,
            hasReportedProblems,
        );
        if (!shouldClear && !shouldValidate) return;
        if (this.#error.message) this.#setError({ message: "", reportChanges: false });
        // The control revalidates itself when it updates, which is after the event that changed it.
        await this.updateComplete;
        if (shouldValidate) {
            this.#report(this.#problems);
        } else if (this.#reportedProblems.length) {
            this.#report([]);
        }
    }

    protected emitChange() {
        this.dispatchEvent(new Event("change", { bubbles: true, composed: true }));
    }

    override connectedCallback() {
        super.connectedCallback();
        this.elementInternals.setFormValue(this.formValue);
        // A control that moves into a field tells it again, since the new field hasn't heard it.
        this.#reportedNote = EMPTY_NOTE_KEY;
        if (this.hasUpdated) this.#reportNote();
    }

    protected override firstUpdated(changed: Map<PropertyKey, unknown>) {
        super.firstUpdated(changed);
        if (this.autofocus) this.focus();
        this.#observeStatusSize();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        super.updated(changed);
        this.#observeStatusSize();
        this.elementInternals.setFormValue(this.formValue);
        this.#syncValidity();
        if (changed.has("error")) this.#errorChanged();
        this.#reportNote();
    }

    // Tells the field the control's note when it has changed
    #reportNote() {
        const note = this.note;
        const key = typeof note === "string" ? note : (note?.key ?? EMPTY_NOTE_KEY);
        if (key === this.#reportedNote) return;
        this.#reportedNote = key;
        this.dispatchEvent(new KControlNoteEvent(this, note ?? ""));
    }

    // Called whenever something changes the error property.
    #errorChanged() {
        if (!this.#error.reportChanges) return;
        if (this.#error.message) {
            this.#report(this.#problems, true);
        } else {
            const rest = this.#reportedProblems.filter((problem) => !problem.fromErrorProperty);
            if (rest.length !== this.#reportedProblems.length) this.#report(rest);
        }
    }

    #setError(error: FormControlError) {
        const previous = this.#error.message;
        this.#error = error;
        this.requestUpdate("error", previous);
    }

    // Sync the `error` and result of `check()` into `#problems` and `elementInternals`
    #syncValidity() {
        if (!this.hasUpdated) return;
        const problems = this.#error.message
            ? [
                  { flag: "customError", message: this.#error.message, fromErrorProperty: true } satisfies Problem,
                  ...this.check(),
              ]
            : this.check();
        this.#problems = problems.map(({ message, ...rest }) => ({
            ...rest,
            message: typeof message === "string" ? message : t(message),
        }));
        const [first] = this.#problems;
        if (first === undefined) return this.elementInternals.setValidity({});
        const flags: ValidityStateFlags = {};
        for (const { flag } of problems) flags[flag] = true;
        this.elementInternals.setValidity(flags, first.message, this.anchorElement ?? undefined);
    }

    formResetCallback() {
        this.#touched = false;
        this.resetValue();
        this.elementInternals.states?.delete(CONTROL_STATES.reporting);
    }

    formDisabledCallback(disabled: boolean) {
        this.disabled = disabled;
    }

    /** What shows the status, which a request for a new one is passed on to. Defaults to the control's own `k-status`. */
    protected get statusTarget(): Element | null {
        return this.renderRoot.querySelector(K_STATUS);
    }

    async #renderStatusTarget() {
        this.#hasRenderedStatus = true;
        this.requestUpdate();
        await this.updateComplete;
        return this.statusTarget;
    }

    // Leaves the end of the text clear of the status when it is overlaid on the control, once it has a status to clear.
    #observeStatusSize() {
        const status = this.renderRoot.querySelector<HTMLElement>(`.${STATUS_CLASS}`);
        if (!status || status === this.#observedStatus) return;
        this.#observedStatus = status;
        this.#elementObservers.observeSize(status, () => this.#reserveRoomForStatus(status));
    }

    // Leaves the end of the text clear of the status when it is overlaid on the control.
    #reserveRoomForStatus(status: HTMLElement) {
        const width = status.offsetWidth;
        this.style.setProperty("--_status-width", width ? `calc(${width}px + var(--k-line-spacing))` : "0px");
    }

    /**
     * The control's `k-status`, which is overlaid on the end of the control unless the control styles `STATUS_CLASS` otherwise.
     * A control that has no status to show, and has not been asked for one, renders none.
     */
    protected renderStatus() {
        this.#hasRenderedStatus ||=
            this.status !== "" ||
            this.statusColor !== null ||
            this.statusMessage !== "" ||
            this.hasSlotted(CONTROL_STATUS_SLOTS.status) ||
            this.hasSlotted(CONTROL_STATUS_SLOTS.statusMessage);
        if (!this.#hasRenderedStatus) return nothing;
        return html`<k-status
            class=${STATUS_CLASS}
            part="status"
            state=${this.status}
            color=${ifDefined(this.statusColor ?? undefined)}
            message=${this.statusMessage}
            >${this.renderStatusSlots(STATUS_SLOTS.state, STATUS_SLOTS.message)}</k-status
        >`;
    }

    /** Passes the control's slotted `status` and `status:message` content on, as the slots `statusSlot` and `messageSlot` of the element it goes into. */
    protected renderStatusSlots(statusSlot: string, messageSlot: string) {
        const { status, statusMessage } = CONTROL_STATUS_SLOTS;
        return html`${this.hasSlotted(status) ? html`<slot name=${status} slot=${statusSlot}></slot>` : nothing}${this.hasSlotted(statusMessage) ? html`<slot name=${statusMessage} slot=${messageSlot}></slot>` : nothing}`;
    }

    protected override render() {
        return this.renderControl();
    }
}
