import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ContextConsumer } from "../../core/context.ts";
import { createRandomId } from "../../core/crypto.ts";
import { syncAttribute } from "../../core/dom/attribute.ts";
import { KAfterSelectEvent, KBeforeSelectEvent } from "../../core/events/common.ts";
import { KSidebarActivatedEvent, KSidebarSelectEvent } from "../../core/events/sidebar.ts";
import { SIDEBAR_CONTEXT } from "../../core/sidebar.ts";
import "../icon/icon.ts";
import "../tooltip/tooltip.ts";
import "../a/a.ts";
import { styles } from "./sidebar-item.styles.ts";
import { K_SIDEBAR_ITEM } from "./sidebar-item.tag.ts";

/**
 * One entry in a `k-sidebar`. In the sidebar's rail it shrinks to its icon, or the first letter of its label.
 *
 * @slot - the label
 * @fires k:before:select - before a click makes the item active; cancelable
 * @fires k:after:select - after a click made the item active
 */
@customElement(K_SIDEBAR_ITEM)
export class KSidebarItem extends KallistoElement {
    static override styles = styles;
    static override shadowRootOptions = { ...KallistoElement.shadowRootOptions, delegatesFocus: true };

    @property() accessor href = "";
    /** The name of a `k-icon`, shown before the label. */
    @property() accessor icon = "";
    @property({ type: Boolean, reflect: true }) accessor active = false;

    @state() accessor label = "";

    #activationId = createRandomId();

    #hasCompletedFirstUpdate = false;

    #sidebarContext = new ContextConsumer(this, SIDEBAR_CONTEXT, ({ lastActivatedId }) => {
        // An item marked `active` declares it is active in its first update, so a context change before then must not
        // switch it off.
        if (!this.#hasCompletedFirstUpdate || lastActivatedId === this.#activationId || !this.active) return;
        if (this.isPassive) return;
        this.active = false;
    });

    get #rail() {
        return this.#sidebarContext.value.rail;
    }

    #updateLabelAndCurrentLink = () => {
        this.label = this.textContent?.trim() ?? "";
        this.#forwardAriaCurrentToSlottedLinkElement();
    };

    #slottedLinkElement: Element | null = null;

    // add aria-current to slotted element if it is a <a> or a <button>
    #forwardAriaCurrentToSlottedLinkElement() {
        const link = this.href ? null : this.querySelector(":scope > :is(a, button)");
        if (this.#slottedLinkElement && this.#slottedLinkElement !== link)
            this.#slottedLinkElement.removeAttribute("aria-current");
        this.#slottedLinkElement = link;
        if (!link) return;
        syncAttribute(link, "aria-current", "page", this.active);
    }

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.#forwardAriaCurrentToSlottedLinkElement();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        this.#hasCompletedFirstUpdate = true;
        if (changed.has("active") || changed.has("href")) this.#forwardAriaCurrentToSlottedLinkElement();
        if (changed.has("active") && this.active)
            this.dispatchEvent(new KSidebarActivatedEvent(this, this.#activationId));
    }

    constructor() {
        super();
        this.addEventListener("click", this.#clickHandler);
    }

    #clickHandler = async (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const before = new KBeforeSelectEvent(this, this, "active");
        if (!this.shouldProceed(before)) return;
        this.dispatchEvent(new KSidebarSelectEvent(this));
        this.active = true;
        // wait for updated() to fire its k:sidebar:activated
        await this.updateComplete;
        this.dispatchEvent(new KAfterSelectEvent(this, this, "active"));
    };

    #renderIcon() {
        if (this.icon) return html`<k-icon name=${this.icon}></k-icon>`;
        if (this.#rail) {
            const letter = new Intl.Segmenter().segment(this.label)[Symbol.iterator]().next().value?.segment ?? "";
            return html`<span class="letter" aria-hidden="true">${letter}</span>`;
        }
        return nothing;
    }

    protected override render() {
        const ariaCurrent = this.active ? "page" : nothing;
        const content = html`
            ${this.#renderIcon()}
            <span class=${this.#rail ? "label railed" : "label"}><slot @slotchange=${this.#updateLabelAndCurrentLink}></slot></span>
            ${this.#rail ? html`<k-tooltip anchor=".row" placement="end" align="center" text=${this.label}></k-tooltip>` : nothing}
        `;
        return this.href
            ? html`<k-a variant="plain"><a class="row" part="link" aria-current=${ariaCurrent} href=${this.href}>${content}</a></k-a>`
            : html`<span class="row" part="link">${content}</span>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SIDEBAR_ITEM]: KSidebarItem;
    }
}
