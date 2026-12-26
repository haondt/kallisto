import { html, nothing, type TemplateResult } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ContextProvider } from "../../core/context.ts";
import { type ControlNote, KAfterValidateEvent, KControlNoteEvent } from "../../core/events/common.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { CONTROL_CONTEXT } from "../../core/form/control-context.ts";
import type { LanguageLocalizedProblem } from "../../core/form/validity.ts";
import type { MaxWidth } from "../../core/layout.ts";
import { styles } from "./field.styles.ts";
import { K_FIELD } from "./field.tag.ts";

type Control = KallistoFormControl;

export const FIELD_VARIANTS = { default: "default", seamless: "seamless" } as const;
export type FieldVariant = (typeof FIELD_VARIANTS)[keyof typeof FIELD_VARIANTS];

/**
 * A container with a label, a description and an error message. Integrates deeply with k-* controls:
 * - shows error messages of inner controls
 *
 * @slot - the controls, or any content
 * @slot description - the description, in place of the `description` attribute
 * @csspart field - the column around everything
 * @csspart label - the label
 * @csspart description - the description
 * @csspart note - what the controls last said about their values, such as what a cron expression means
 * @csspart error - the error messages, one to a line
 */
@customElement(K_FIELD)
export class KField extends KallistoElement {
    static override styles = styles;

    @property() accessor label = "";
    @property() accessor description = "";
    /**
     * An error of the field's own. Purely aesthetic, and completly unmanaged and disconnected from k-form and k-* controls.
     */
    @property() accessor error = "";
    /**
     * `seamless` shows no label, description or messages, and tells the controls inside to look like the text around
     * them. The controls are still named and described.
     */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: FieldVariant = "default";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor maxWidth: MaxWidth = "full";

    // What the field says about itself to the controls inside it, which decide what to do with it.
    #provider = new ContextProvider(this, CONTROL_CONTEXT);

    // What each control last told the field to show. A new `k:after:validate` from the control replaces it.
    #reportedProblems = new Map<Control, LanguageLocalizedProblem[]>();

    // What the controls last said about their values: the latest one, and the control that said it.
    #note: { control: Control; content: string | TemplateResult } | null = null;

    constructor() {
        super();
        this.addEventListener(KAfterValidateEvent.type, this.#recordProblemsFromOwnControl);
        this.addEventListener(KControlNoteEvent.type, this.#recordNoteFromOwnControl);
    }

    // The control an event came from, if this is the nearest field around it.
    #controlOf(target: EventTarget | null) {
        return target instanceof KallistoFormControl && target.closest(this.localName) === this ? target : undefined;
    }

    #recordProblemsFromOwnControl = (e: KAfterValidateEvent) => {
        const control = this.#controlOf(e.target);
        if (control) this.#recordReportedProblems(control, e.detail.reportedProblems);
    };

    #recordNoteFromOwnControl = (e: KControlNoteEvent) => {
        const control = this.#controlOf(e.target);
        if (!control) return;
        this.#note = this.#noteOf(control, e.detail.note || null);
        this.requestUpdate();
    };

    #recordReportedProblems(control: Control, problems: LanguageLocalizedProblem[]) {
        if (problems.length) this.#reportedProblems.set(control, problems);
        else this.#reportedProblems.delete(control);
        this.requestUpdate();
    }

    // Resets the list to what the controls are reporting now. That picks up a control that reported before this was
    // listening, such as one the server rendered with an `error`, or while it was outside the field.
    #sync() {
        const controls = this.#controls;
        for (const control of controls) {
            const problems = control.reportedProblems;
            if (problems.length) this.#reportedProblems.set(control, problems);
            else this.#reportedProblems.delete(control);
        }
        for (const control of this.#reportedProblems.keys()) {
            if (!controls.includes(control)) this.#reportedProblems.delete(control);
        }
        // A control that left can't say its note is gone.
        if (this.#note && !controls.includes(this.#note.control)) this.#note = null;
        this.requestUpdate();
    }

    // A control that said something before this was listening: the last one in document order.
    #initializeNote() {
        const control = this.#controls.findLast((c) => c.note);
        this.#note = control ? this.#noteOf(control, control.note) : null;
    }

    // The controls' messages in document order, then the field's own.
    get #errorMessages() {
        const own = this.error ? [this.error] : [];
        const reported = this.#controls.flatMap((control) =>
            (this.#reportedProblems.get(control) ?? []).map((problem) => problem.message),
        );
        return [...reported, ...own];
    }

    // The controls this field answers for: those inside it that no nearer field claims.
    get #controls() {
        return [...this.querySelectorAll("*")].filter(
            (el): el is Control => el instanceof KallistoFormControl && el.closest(this.localName) === this,
        );
    }

    get #seamless() {
        return this.variant === FIELD_VARIANTS.seamless;
    }

    get #slottedDescription() {
        return this.getSlotted("description");
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        if (!this.hasUpdated) {
            this.#sync();
            this.#initializeNote();
        }
    }

    protected override updated() {
        const { label, description, seamless } = this.#provider.value;
        const next = {
            label: this.label,
            description: this.description || this.#slottedDescription?.textContent?.trim() || "",
            seamless: this.#seamless,
        };
        if (next.label !== label || next.description !== description || next.seamless !== seamless)
            this.#provider.publish(next);
    }

    #focus() {
        this.#controls[0]?.focus();
    }

    #noteOf(control: Control, note: ControlNote | null) {
        if (!note) return null;
        return { control, content: typeof note === "string" ? note : note.template };
    }

    protected override render() {
        const errorMessages = this.#errorMessages;
        const seamless = this.#seamless;
        const note = this.#note?.content;
        return html`<div part="field" class="field">
            ${this.label && !seamless ? html`<label part="label" @click=${this.#focus}>${this.label}</label>` : nothing}
            <p part="description" ?hidden=${(!this.description && !this.#slottedDescription) || seamless}>
                <slot name="description" @slotchange=${() => this.requestUpdate()}>${this.description}</slot>
            </p>
            <slot @slotchange=${() => this.#sync()}></slot>
            <div part="note" ?hidden=${!note || seamless}>${note}</div>
            <p part="error" role="alert" ?hidden=${!errorMessages.length || seamless}>${errorMessages.map((message, i) => html`${i ? html`<br />` : nothing}${message}`)}</p>
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_FIELD]: KField;
    }
}
