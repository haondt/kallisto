import { ContextConsumer } from "@lit/context";
import { html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import "../../core/context.ts";
import { KAfterSelectEvent, KBeforeSelectEvent } from "../../core/events/common.ts";
import { KSidebarActivatedEvent, KSidebarSelectEvent } from "../../core/events/sidebar.ts";
import { createRandomId } from "../../core/random-id.ts";
import { SIDEBAR_CONTEXT } from "../sidebar/sidebar-context.ts";
import "../icon/icon.ts";
import "../tooltip/tooltip.ts";
import "../a/a.ts";
import { styles } from "./sidebar-item.styles.ts";

/**
 * One entry in a `k-sidebar`. In the sidebar's rail it shrinks to its icon, or the first letter of its label.
 *
 * @slot - the label
 * @fires k:before:select - before a click makes the item active; cancelable
 * @fires k:after:select - after a click made the item active
 */
@customElement("k-sidebar-item")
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

    #sidebarInfo = new ContextConsumer(this, {
        context: SIDEBAR_CONTEXT,
        subscribe: true,
        callback: ({ lastActivatedId }) => {
            // An item marked `active` declares it is active in its first update, so a context change before then must not
            // switch it off.
            if (!this.#hasCompletedFirstUpdate || lastActivatedId === this.#activationId || !this.active) return;
            if (this.isPassive) return;
            this.active = false;
        },
    });

    get #rail() {
        return this.#sidebarInfo.value?.rail ?? false;
    }

    #updateLabelAndCurrentLink = () => {
        this.label = this.textContent?.trim() ?? "";
        this.#forwardCurrentToSlottedLink();
    };

    #currentLink: Element | null = null;

    // Without an href, the link or button is the page's. It, not the row around it, is what the current page marks.
    #forwardCurrentToSlottedLink() {
        const link = this.href ? null : this.querySelector(":scope > :is(a, button)");
        if (this.#currentLink && this.#currentLink !== link) this.#currentLink.removeAttribute("aria-current");
        this.#currentLink = link;
        if (!link) return;
        if (this.active) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        this.#hasCompletedFirstUpdate = true;
        if (changed.has("active") || changed.has("href")) this.#forwardCurrentToSlottedLink();
        if (changed.has("active") && this.active) this.dispatchEvent(new KSidebarActivatedEvent(this.#activationId));
    }

    constructor() {
        super();
        this.addEventListener("click", this.#onClick);
    }

    #onClick = async (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const before = new KBeforeSelectEvent(this, "active");
        const proceed = this.shouldProceed(before);
        if (!before.defaultPrevented) this.dispatchEvent(new KSidebarSelectEvent());
        if (!proceed) return;
        this.active = true;
        // The item declares it is active in its update, which is when the others switch off.
        await this.updateComplete;
        this.dispatchEvent(new KAfterSelectEvent(this, "active"));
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
            ${this.#rail ? html`<k-tooltip placement="end" align="center" text=${this.label}></k-tooltip>` : nothing}
        `;
        return this.href
            ? html`<k-a variant="skeleton"><a class="row" part="link" aria-current=${ariaCurrent} href=${this.href}>${content}</a></k-a>`
            : html`<span class="row" part="link">${content}</span>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-sidebar-item": KSidebarItem;
    }
}
