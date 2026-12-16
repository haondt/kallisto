import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { resolveElementReferences } from "../../core/dom/element-reference.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { resolveEventTypes } from "../../core/events/resolve.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import { parseDuration } from "../../core/humanize.ts";
import { EventListeners } from "../../core/listeners.ts";
import { getLogger } from "../../core/log.ts";
import "../spinner/spinner.ts";
import { styles } from "./button.styles.ts";
import { K_BUTTON } from "./tag.ts";

export const BUTTON_VARIANTS = {
    fill: "fill",
    ghost: "ghost",
    plain: "plain",
    outline: "outline",
    border: "border",
    borderless: "borderless",
} as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[keyof typeof BUTTON_VARIANTS];
export const BUTTON_TYPES = { button: "button", submit: "submit", reset: "reset" } as const;
export type ButtonType = (typeof BUTTON_TYPES)[keyof typeof BUTTON_TYPES];

const logger = getLogger(K_BUTTON);

@customElement(K_BUTTON)
export class KButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: ButtonVariant = "fill";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color = "text";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor type: ButtonType = "button";
    /** Makes the button a switch: clicking it toggles `toggled`, and while it isn't toggled the button is faded. */
    @property({ type: Boolean, reflect: true }) accessor toggleable = false;
    @property({ type: Boolean, reflect: true }) accessor toggled = false;
    @property() accessor name = "";
    @property() accessor value = "";
    @property({ type: Boolean, attribute: "formnovalidate" }) accessor formNoValidate = false;
    @property({ attribute: "form" }) accessor formId: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor loading = false;
    /** Space-separated events that turn `loading` on. */
    @property() accessor showLoading = "";
    /** Space-separated events that turn `loading` off. */
    @property() accessor hideLoading = "";
    /** Selector for the elements whose loading events count. Defaults to this button. */
    @property() accessor loadingSource: string | null = null;
    /** How long a show event waits before the spinner appears, so fast work never shows it: "200ms", "0.2s" or 200.
     * Defaults to --k-loading-delay. */
    @property() accessor loadingDelay: string | null = null;

    // "waiting" is between a show event and the spinner appearing; a hide event in that window cancels it.
    #loadingState: "idle" | "waiting" = "idle";
    #listeners = new EventListeners(this);

    constructor() {
        super();
        // The inner button is in the shadow root, so an `aria-label` on the host doesn't name it.
        new ForwardAttributes(this, { target: () => this.renderRoot.querySelector("button"), names: ["aria-label"] });
    }

    get form(): HTMLFormElement | null {
        if (this.formId === null) return this.closest("form");
        const form = (this.getRootNode() as Document | ShadowRoot).getElementById(this.formId);
        return form instanceof HTMLFormElement ? form : null;
    }

    override activatedCallback() {
        super.activatedCallback();
        this.#listen();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        const rebind = changed.has("showLoading") || changed.has("hideLoading") || changed.has("loadingSource");
        if (rebind && this.isConnected) this.#listen();
    }

    #listen() {
        this.#listeners.clear();
        // A source selector means listening on the document, in the capture phase so that events that don't bubble count.
        const target = this.loadingSource === null ? this : document;
        const options = { capture: this.loadingSource !== null };
        for (const name of resolveEventTypes(this.showLoading))
            this.#listeners.add(target, name, this.#showLoadingHandler, options);
        for (const name of resolveEventTypes(this.hideLoading))
            this.#listeners.add(target, name, this.#hideLoadingHandler, options);
    }

    #isFromSource(event: Event) {
        if (this.loadingSource === null) return true;
        if (!(event.target instanceof Element)) return false;
        return resolveElementReferences(this, this.loadingSource).includes(event.target);
    }

    #showLoadingHandler = (event: Event) => {
        if (!this.#isFromSource(event) || this.isPassive) return;
        this.#loadingState = "waiting";
        setTimeout(() => {
            if (this.#loadingState === "waiting") this.loading = true;
        }, this.#loadingDelay());
    };

    #loadingDelay() {
        const delay = parseDuration(this.loadingDelay);
        if (this.loadingDelay !== null && delay === null)
            logger.warnOnce(`"${this.loadingDelay}" is not a valid timespan`);
        return delay ?? parseDuration(getComputedStyle(this).getPropertyValue("--_button-loading-delay")) ?? 0;
    }

    #hideLoadingHandler = (event: Event) => {
        if (!this.#isFromSource(event) || this.isPassive) return;
        this.#loadingState = "idle";
        this.loading = false;
    };

    #toggle() {
        const state = this.toggled ? TOGGLE_STATES.off : TOGGLE_STATES.on;
        if (!this.shouldProceed(new KBeforeToggleEvent(this, state))) return;
        this.toggled = state === TOGGLE_STATES.on;
        this.dispatchEvent(new KAfterToggleEvent(this, state));
    }

    // The inner button is in the shadow root, so it can't submit or reset the page's form itself. Submitting through a
    // temporary real button makes `event.submitter`, `name=value` and `formnovalidate` work as for a native button.
    #toggleAndFormActionHandler() {
        if (this.toggleable) this.#toggle();
        const form = this.form;
        if (!form) return;
        if (this.type === "reset") return form.reset();
        if (this.type !== "submit") return;
        const submitter = document.createElement("button");
        submitter.type = "submit";
        submitter.hidden = true;
        if (this.name) submitter.name = this.name;
        submitter.value = this.value;
        submitter.formNoValidate = this.formNoValidate;
        form.append(submitter);
        try {
            submitter.click();
        } finally {
            submitter.remove();
        }
    }

    protected override render() {
        return html`<button
            part="button"
            type="button"
            ?disabled=${this.disabled}
            aria-busy=${this.loading ? "true" : "false"}
            aria-pressed=${this.toggleable ? String(this.toggled) : nothing}
            @click=${this.#toggleAndFormActionHandler}
        >
            ${this.loading ? html`<k-spinner aria-hidden="true" size="l"></k-spinner>` : nothing}<slot></slot>
        </button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_BUTTON]: KButton;
    }
}
