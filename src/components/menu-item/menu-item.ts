import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../frame/frame.ts";
import "../icon/icon.ts";
import { styles } from "./menu-item.styles.ts";

/**
 * One entry in a `k-menu`. Choosing it fires the menu's `k:before:select` and `k:after:select`, or listen for `click` on it.
 * A `toggleable` item can be `active`, which a check shows, and choosing it toggles that.
 *
 * @slot - the label
 */
@customElement("k-menu-item")
export class KMenuItem extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor active = false;
    /** Choosing it toggles `active`, which a check shows. */
    @property({ type: Boolean, reflect: true }) accessor toggleable = false;

    constructor() {
        super();
        this.addEventListener("keydown", this.#onKey);
    }

    override connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute("tabindex")) this.tabIndex = -1;
    }

    #onKey = (e: KeyboardEvent) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.click();
    };

    protected override updated() {
        this.setAttribute("role", this.toggleable ? "menuitemcheckbox" : "menuitem");
        if (this.toggleable) this.setAttribute("aria-checked", String(this.active));
        else this.removeAttribute("aria-checked");
    }

    protected override render() {
        return html`<k-frame flex="row" align="center" justify="space-between" gap="control" padding="control"
            ><span class="label"><slot></slot></span>${this.toggleable ? html`<k-icon name="check"></k-icon>` : nothing}</k-frame
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-menu-item": KMenuItem;
    }
}
