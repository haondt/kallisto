import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { parseDuration } from "../../core/humanize.ts";
import "../icon/icon.ts";
import { styles } from "./button.styles.ts";

export const BUTTON_VARIANTS = ["fill", "ghost", "skeleton", "outline", "border", "borderless"] as const;
export type ButtonVariant = (typeof BUTTON_VARIANTS)[number];
export const BUTTON_COLORS = [
    "text-strong",
    "text",
    "text-weak",
    "primary",
    "accent",
    "danger",
    "success",
    "secret",
] as const;
export type ButtonColor = (typeof BUTTON_COLORS)[number];
export const BUTTON_TYPES = ["button", "submit", "reset"] as const;
export type ButtonType = (typeof BUTTON_TYPES)[number];

@customElement("k-button")
export class KButton extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    @property({ reflect: true }) accessor variant: ButtonVariant = "fill";
    @property({ reflect: true }) accessor color: ButtonColor = "text";
    @property({ reflect: true }) accessor type: ButtonType = "button";
    @property() accessor name = "";
    @property() accessor value = "";
    @property({ type: Boolean, attribute: "formnovalidate" }) accessor formNoValidate = false;
    @property({ attribute: "form" }) accessor formId: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor disabled = false;
    @property({ type: Boolean, reflect: true }) accessor loading = false;
    /** Space-separated events that turn `loading` on. */
    @property({ attribute: "show-loading" }) accessor showLoading = "";
    /** Space-separated events that turn `loading` off. */
    @property({ attribute: "hide-loading" }) accessor hideLoading = "";
    /** Selector for the elements whose loading events count. Defaults to this button. */
    @property({ attribute: "loading-source" }) accessor loadingSource: string | null = null;
    /** How long a show event waits before the spinner appears, so fast work never shows it: "200ms", "0.2s" or 200.
     * Defaults to --k-loading-delay. */
    @property({ attribute: "loading-delay" }) accessor loadingDelay: string | null = null;

    // "waiting" is between a show event and the spinner appearing; a hide event in that window cancels it.
    #loadingState: "idle" | "waiting" = "idle";
    #listeners: AbortController | null = null;

    get form(): HTMLFormElement | null {
        if (this.formId === null) return this.closest("form");
        const form = (this.getRootNode() as Document | ShadowRoot).getElementById(this.formId);
        return form instanceof HTMLFormElement ? form : null;
    }

    override connectedCallback() {
        super.connectedCallback();
        this.#listen();
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.#listeners?.abort();
        this.#listeners = null;
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        const rebind = changed.has("showLoading") || changed.has("hideLoading") || changed.has("loadingSource");
        if (rebind && this.isConnected) this.#listen();
    }

    #listen() {
        this.#listeners?.abort();
        this.#listeners = new AbortController();
        const { signal } = this.#listeners;
        // A source selector means listening on the document, so those events must bubble.
        const target = this.loadingSource === null ? this : document;
        for (const name of this.showLoading.split(/\s+/).filter(Boolean))
            target.addEventListener(name, this.#onShow, { signal });
        for (const name of this.hideLoading.split(/\s+/).filter(Boolean))
            target.addEventListener(name, this.#onHide, { signal });
    }

    #isFromSource(event: Event) {
        if (this.loadingSource === null) return true;
        return event.target instanceof Element && event.target.matches(this.loadingSource);
    }

    #onShow = (event: Event) => {
        if (!this.#isFromSource(event)) return;
        this.#loadingState = "waiting";
        setTimeout(() => {
            if (this.#loadingState === "waiting") this.loading = true;
        }, this.#loadingDelay());
    };

    #loadingDelay() {
        return (
            parseDuration(this.loadingDelay) ??
            parseDuration(getComputedStyle(this).getPropertyValue("--button-loading-delay")) ??
            0
        );
    }

    #onHide = (event: Event) => {
        if (!this.#isFromSource(event)) return;
        this.#loadingState = "idle";
        this.loading = false;
    };

    // The inner button is in the shadow root, so it can't submit or reset the page's form itself. Submitting through a
    // temporary real button makes `event.submitter`, `name=value` and `formnovalidate` work as for a native button.
    #onClick() {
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
            @click=${this.#onClick}
        >
            ${this.loading ? html`<k-icon name="loader-circle"></k-icon>` : nothing}<slot></slot>
        </button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-button": KButton;
    }
}
