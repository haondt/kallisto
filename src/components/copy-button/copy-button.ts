import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KCopyAfterCopyEvent, KCopyBeforeCopyEvent } from "../../core/events/copy.ts";
import { parseDuration } from "../../core/humanize.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import "../icon-button/icon-button.ts";
import { styles } from "./copy-button.styles.ts";
import { K_COPY_BUTTON } from "./copy-button.tag.ts";

async function copyText(text: string) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {}
    // navigator.clipboard only exists on https and localhost.
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    try {
        area.select();
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        area.remove();
    }
}

/**
 * An icon button that copies `text` to the clipboard, then shows a check for a moment.
 *
 * @fires k:copy:beforecopy - before a click copies the text; cancelable
 * @fires k:copy:aftercopy - after the text was copied
 */
@customElement(K_COPY_BUTTON)
export class KCopyButton extends KallistoElement {
    static override styles = styles;

    /** What to copy. */
    @property() accessor text = "";
    /** Accessible name of the button. Without one it is "Copy", in the page's language. */
    @property() accessor label = "";
    @property({ type: Boolean, reflect: true }) accessor copied = false;

    #timer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        super();
        new LanguageController(this);
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        clearTimeout(this.#timer);
    }

    async #copyAndShowCopied() {
        const text = this.text;
        if (!this.shouldProceed(new KCopyBeforeCopyEvent(this, text))) return;
        if (!(await copyText(text))) return;
        this.copied = true;
        this.dispatchEvent(new KCopyAfterCopyEvent(this, text));
        clearTimeout(this.#timer);
        const duration = parseDuration(getComputedStyle(this).getPropertyValue("--_copy-button-copied-duration"));
        this.#timer = setTimeout(() => {
            this.copied = false;
        }, duration ?? 0);
    }

    protected override render() {
        return html`<k-icon-button
                icon=${this.copied ? "check" : "copy"}
                label=${this.label || t(msg("copyButtonLabel"))}
                color=${this.copied ? "success" : "text"}
                @click=${this.#copyAndShowCopied}
            ></k-icon-button>
            <span class="status" role="status">${this.copied ? t(msg("copyButtonCopied")) : ""}</span>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_COPY_BUTTON]: KCopyButton;
    }
}
