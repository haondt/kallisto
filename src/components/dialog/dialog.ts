import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Teardown } from "../../core/function.ts";
import { OnOffStateController } from "../../core/on-off.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import { lockScrolling } from "../../core/scroll/lock.ts";
import { styles } from "./dialog.styles.ts";
import { K_DIALOG } from "./tag.ts";

@customElement(K_DIALOG)
export class KDialog extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    @property({ type: Boolean, reflect: true }) accessor dismissible = false;
    /* used only for aria attributes */
    @property() accessor label = "";

    #onOffController = new OnOffStateController(this, {
        isOn: () => this.open,
        setOn: (isOn) => (this.open = isOn),
    });
    #releaseScrollLock: Teardown | null = null;

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open && this.dismissible,
            () => this.#onOffController.turnOff("backdrop"),
            () => null,
            () => this.#dialog,
        );
    }

    get #dialog() {
        return this.renderRoot.querySelector("dialog")!;
    }

    override disconnectedCallback() {
        this.#hideDialog();
        super.disconnectedCallback();
    }

    protected override updated() {
        this.#syncDialog();
    }

    #syncDialog() {
        if (this.open) this.#showDialog();
        else this.#hideDialog();
    }

    #showDialog() {
        const dialog = this.#dialog;
        if (!dialog.open) dialog.showModal();
        this.#releaseScrollLock ??= lockScrolling(this.ownerDocument.documentElement);
    }

    #hideDialog() {
        const dialog = this.renderRoot.querySelector("dialog");
        if (dialog?.open) dialog.close();
        this.#releaseScrollLock?.();
        this.#releaseScrollLock = null;
    }

    #turnOffFromCancel = (e: Event) => {
        e.preventDefault();
        if (this.dismissible) this.#onOffController.turnOff("cancel");
    };

    #turnOffFromClose = () => {
        // `close` arrives in a later task, so the dialog may have been shown again since it closed.
        if (this.#dialog.open) return;
        this.#onOffController.turnOff("close");
        this.#syncDialog();
    };

    protected override render() {
        return html`<dialog
            part="dialog"
            aria-label=${this.label || nothing}
            @cancel=${this.#turnOffFromCancel}
            @close=${this.#turnOffFromClose}
        ><slot></slot></dialog>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_DIALOG]: KDialog;
    }
}
