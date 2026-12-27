import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { styleMap } from "lit/directives/style-map.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KAfterOffEvent, KBeforeOffEvent, KTriggerOffEvent } from "../../core/events/common.ts";
import { parseDuration } from "../../core/humanize.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { getLogger } from "../../core/log.ts";
import { ElementObservers } from "../../core/observe.ts";
import { STATUS_TEMPLATES } from "../../core/status.ts";
import "../icon/icon.ts";
import "../icon-button/icon-button.ts";
import { Countdown } from "./countdown.ts";
import type { ToastColor, ToastTemplate } from "./toast.spec.ts";
import { styles } from "./toast.styles.ts";
import { K_TOAST } from "./toast.tag.ts";

const logger = getLogger(K_TOAST);

@customElement(K_TOAST)
export class KToast extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor template: ToastTemplate | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: ToastColor | null = null;
    @property() accessor label = "";
    @property() accessor body = "";
    @property({ emptyMeansOmitted: true }) accessor duration: string | null = null;

    #durationCountdown = new Countdown(() => this.#dismissIfTimedOut());
    #leaveCountdown = new Countdown(() => this.#dismissIfTimedOut());
    #holds = new Set<"hover" | "focus">();

    constructor() {
        super();
        new LanguageController(this);
        new ElementObservers(this).observeHostMutations({ childList: true });
        this.addDirectEventListener(KTriggerOffEvent.type, (e) => this.#dismiss(e.detail.reason));
        this.addEventListener("pointerenter", () => this.#hold("hover"));
        this.addEventListener("pointerleave", () => this.#release("hover"));
        this.addEventListener("focusin", () => this.#hold("focus"));
        this.addEventListener("focusout", (e) => {
            const next = e.relatedTarget as Node | null;
            if (next && (this.contains(next) || this.renderRoot.contains(next))) return;
            this.#release("focus");
        });
    }

    override activatedCallback() {
        super.activatedCallback();
        this.requestUpdate();
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        this.#durationCountdown.reset();
        this.#leaveCountdown.reset();
        this.#holds.clear();
    }

    protected override updated() {
        const durationMs = this.#readDuration() || null;
        if (this.isConnected && durationMs !== this.#durationCountdown.initialDurationMs) this.#startCountdown();
    }

    get #isHeld() {
        return this.#holds.size > 0;
    }

    #startCountdown() {
        this.#durationCountdown.reset();
        this.#leaveCountdown.reset();
        const durationMs = this.#readDuration();
        if (!durationMs) return;
        this.#durationCountdown.start(durationMs);
        if (this.#isHeld) this.#durationCountdown.pause();
    }

    #readDuration() {
        const durationMs = parseDuration(this.duration);
        if (this.duration !== null && durationMs === null)
            logger.warnOnce(`"${this.duration}" is not a valid timespan`);
        return durationMs ?? this.#readDurationToken("--_toast-duration") ?? 0;
    }

    #readDurationToken(name: string) {
        return parseDuration(getComputedStyle(this).getPropertyValue(name));
    }

    #hold(source: "hover" | "focus") {
        this.#holds.add(source);
        this.#durationCountdown.pause();
        this.#leaveCountdown.reset();
    }

    #release(source: "hover" | "focus") {
        if (!this.#holds.delete(source) || this.#isHeld || !this.#readDuration()) return;
        this.#durationCountdown.resume();
        this.#leaveCountdown.start(this.#readDurationToken("--_toast-leave-duration") ?? 0);
    }

    #dismissIfTimedOut() {
        if (this.#durationCountdown.isFinished && !this.#leaveCountdown.isRunning) this.#dismiss("timeout");
    }

    #dismiss(reason: string | null) {
        if (!this.shouldProceed(new KBeforeOffEvent(this, reason))) return;
        this.dispatchEvent(new KAfterOffEvent(this, reason));
        this.remove();
    }

    #renderTitle(template: (typeof STATUS_TEMPLATES)[ToastTemplate] | undefined) {
        if (!this.label && !template) return nothing;
        return html`<span class="title">
            ${template ? html`<k-icon name=${template.icon}></k-icon>` : nothing}${this.label || template?.label()}
        </span>`;
    }

    #renderBody() {
        return html`<div>${this.hasDefaultSlotContent() ? html`<slot></slot>` : this.body}</div>`;
    }

    protected override render() {
        const template = this.template === null ? undefined : STATUS_TEMPLATES[this.template];
        const color = this.color ?? template?.color;
        const hue = color ? { "--_toast-color": `var(--k-color-${color})` } : {};
        const title = this.#renderTitle(template);
        const hasTitle = title !== nothing;
        return html`<k-lite-frame part="frame" template="card" flex="column" spacing="line" style=${styleMap(hue)}>
            <k-lite-frame flex="row" align="top" gap="line">
                ${hasTitle ? title : this.#renderBody()}
                <span class="spacer"></span>
                <k-icon-button
                    variant="plain"
                    part="close"
                    icon="x"
                    label=${t(msg("toastCloseLabel"))}
                    @click=${() => this.#dismiss("close")}
                ></k-icon-button>
            </k-lite-frame>
            ${hasTitle ? this.#renderBody() : nothing}
        </k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TOAST]: KToast;
    }
}
