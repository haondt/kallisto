import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KAfterSelectEvent, KBeforeSelectEvent, type SelectState } from "../../core/events/common.ts";
import "../icon/icon.ts";
import { styles } from "./menu-item.styles.ts";
import { K_MENU_ITEM } from "./tag.ts";

/**
 * One entry in a `k-menu`. Choosing it fires `k:before:select` and `k:after:select`, or listen for `click` on it, and
 * the menu closes. A `toggleable` item can be `active`, which a check shows, and choosing it toggles that.
 *
 * @slot - the label
 * @fires k:before:select - before choosing the item toggles it and closes the menu; cancelable
 * @fires k:after:select - after choosing the item toggled it
 */
@customElement(K_MENU_ITEM)
export class KMenuItem extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor active = false;
    /** Choosing it toggles `active`, which a check shows. */
    @property({ type: Boolean, reflect: true }) accessor toggleable = false;

    constructor() {
        super();
        this.addEventListener("keydown", this.#clickOnEnterOrSpace);
        this.addEventListener("click", this.#selectItem);
    }

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.#makeFocusable();
        this.#applyRole();
    }

    // A morph that reuses this element strips a `tabindex` that the markup doesn't have, and it doesn't reconnect.
    override focus(options?: FocusOptions) {
        this.#makeFocusable();
        super.focus(options);
    }

    #makeFocusable() {
        if (!this.hasAttribute("tabindex")) this.tabIndex = -1;
    }

    #selectItem = () => {
        const desiredState: SelectState = this.toggleable && !this.active ? "active" : "inactive";
        if (!this.shouldProceed(new KBeforeSelectEvent(this, this, desiredState))) return;
        if (this.toggleable) this.active = desiredState === "active";
        this.dispatchEvent(new KAfterSelectEvent(this, this, desiredState));
    };

    #clickOnEnterOrSpace = (e: KeyboardEvent) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        this.click();
    };

    protected override updated() {
        this.#applyRole();
    }

    #applyRole() {
        this.setAttribute("role", this.toggleable ? "menuitemcheckbox" : "menuitem");
        if (this.toggleable) this.setAttribute("aria-checked", String(this.active));
        else this.removeAttribute("aria-checked");
    }

    protected override render() {
        return html`<k-lite-frame flex="row" align="center" justify="space-between" gap="control" padding="control"
            ><span class="label"><slot></slot></span>${this.toggleable ? html`<k-icon name="check"></k-icon>` : nothing}</k-lite-frame
        >`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_MENU_ITEM]: KMenuItem;
    }
}
