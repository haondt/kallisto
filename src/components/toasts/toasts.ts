import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import {
    KAfterStatusEvent,
    KBeforeStatusEvent,
    KTriggerOffEvent,
    KTriggerStatusEvent,
} from "../../core/events/common.ts";
import { STATUS_TEMPLATES, type StatusState } from "../../core/status.ts";
import { K_TOAST } from "../toast/toast.tag.ts";
import { KToast } from "../toast/toast.ts";
import { TOASTS_PLACEMENTS, type ToastsPlacement } from "./toasts.spec.ts";
import { styles } from "./toasts.styles.ts";
import { K_TOASTS } from "./toasts.tag.ts";

function isToastTemplate(state: StatusState | null | undefined): state is keyof typeof STATUS_TEMPLATES {
    return !!state && state in STATUS_TEMPLATES;
}

@customElement(K_TOASTS)
export class KToasts extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor placement: ToastsPlacement =
        TOASTS_PLACEMENTS.topEnd;
    @property({ type: Number, emptyMeansOmitted: true }) accessor max = 5;

    #trackedToasts = new WeakSet<KToast>();

    constructor() {
        super();
        this.addDirectEventListener(KTriggerStatusEvent.type, (e) => this.#addToastFromEvent(e));
    }

    override activatedCallback() {
        super.activatedCallback();
        this.requestUpdate();
    }

    protected override updated() {
        if (this.isConnected) this.#stack.showPopover();
        this.#dismissOverflowingToasts();
    }

    get #stack() {
        return this.renderRoot.querySelector<HTMLElement>(".stack")!;
    }

    #addToastFromEvent(e: KTriggerStatusEvent) {
        const { state, color, message } = e.detail;
        const template = isToastTemplate(state) ? state : null;
        if (!this.shouldProceed(new KBeforeStatusEvent(this, { state, color, message }))) return;
        const toast = document.createElement(K_TOAST);
        toast.template = template;
        toast.color = color || null;
        toast.body = message ?? "";
        this.append(toast);
        this.dispatchEvent(
            new KAfterStatusEvent(this, { state: template ?? "", color: toast.color, message: toast.body }),
        );
    }

    get #toasts() {
        return [...this.children].filter((child) => child instanceof KToast);
    }

    #trackUntrackedToasts() {
        const untrackedToasts = this.#toasts.filter((toast) => !this.#trackedToasts.has(toast));
        if (!untrackedToasts.length) return [];
        for (const toast of untrackedToasts) this.#trackedToasts.add(toast);
        return untrackedToasts;
    }

    #dismissOverflowingToasts() {
        if (!(this.max > 0)) return;
        const toasts = this.#toasts;
        for (const toast of toasts.slice(0, -this.max)) toast.dispatchEvent(new KTriggerOffEvent(this, "max"));
    }

    #slotChangeHandler() {
        this.#dismissOverflowingToasts();
        const newlyTrackedToasts = this.#trackUntrackedToasts();
        if (!newlyTrackedToasts.length || !this.isConnected) return;
        this.#stack.hidePopover();
        this.#stack.showPopover();
    }

    protected override render() {
        return html`<div class="stack" part="stack" popover="manual" aria-live="polite">
            <div class="toasts"><slot @slotchange=${this.#slotChangeHandler}></slot></div>
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TOASTS]: KToasts;
    }
}
