import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { EditCommitListener } from "../../core/form/edit-commit-listener.ts";
import { forwardTextHints } from "../../core/form/forward.ts";
import { provideValidation } from "../../core/form/validation-context.ts";
import { CONTROL_STATUS_SLOTS } from "../../core/status.ts";
import { K_TEXT_CONTROL } from "./text-control.tag.ts";

/**
 * The base of the controls whose value is text that the user types into a `k-text-control` inside them, such as a
 * quantity or a cron expression. The text is normalized when the user finishes, and the control fires its own `change`
 * after that, if the text differs from what it was when the edit began. The text control inside shows the status,
 * takes the hints, and learns from the control around it whether it is invalid.
 */
export abstract class KallistoTextBackedControl extends KallistoFormControl {
    static override readonly defaultAttributes = ["value"];

    /** The text. The `value` attribute is the starting text, and what reset restores. */
    @property() accessor value = "";
    @property() accessor placeholder = "";

    /** Rewrites `value` into its normal form, if it has one. */
    protected abstract normalizeText(): void;

    /** The `inputmode` of the text control, which picks the on-screen keyboard. */
    protected get textInputMode(): string | undefined {
        return undefined;
    }

    constructor() {
        super();
        provideValidation(this, () => this.reportedProblems.length > 0);
        forwardTextHints(this, () => this.anchorElement);
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector<HTMLElement>(K_TEXT_CONTROL);
    }

    protected override get statusTarget() {
        return this.anchorElement;
    }

    protected resetValue() {
        this.value = this.getAttribute("value") ?? "";
        this.normalizeText();
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        if (!this.hasUpdated) this.normalizeText();
    }

    #takeValueFromTextControl = (e: Event) => {
        this.value = (e.target as HTMLElement & { value: string }).value;
    };

    #editCommitListener = new EditCommitListener(this, {
        value: () => this.value,
        normalizeText: () => this.normalizeText(),
        reportChange: () => this.emitChange(),
    });

    #commitEdit = this.createEventConsumer<Event>(() => {
        this.#editCommitListener.commit();
    });

    protected renderControl() {
        return html`<k-text-control
            exportparts="input"
            autocomplete="off"
            autocapitalize="off"
            .value=${this.value}
            placeholder=${this.placeholder}
            inputmode=${ifDefined(this.textInputMode)}
            ?disabled=${this.disabled}
            status=${this.status}
            status:color=${ifDefined(this.statusColor ?? undefined)}
            status:message=${this.statusMessage}
            @input=${this.#takeValueFromTextControl}
            @change=${this.#commitEdit}
        >${this.renderStatusSlots(CONTROL_STATUS_SLOTS.status, CONTROL_STATUS_SLOTS.statusMessage)}</k-text-control>`;
    }
}
