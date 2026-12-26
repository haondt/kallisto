import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ContextConsumer } from "../../core/context.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { ProxyEvents } from "../../core/events/proxy.ts";
import { K_SECTION } from "../section/section.tag.ts";
import "../icon/icon.ts";
import "../section/section.ts";
import { SIDEBAR_CONTEXT } from "../../core/sidebar.ts";
import "../tooltip/tooltip.ts";
import { styles } from "./sidebar-section.styles.ts";
import { K_SIDEBAR_SECTION } from "./sidebar-section.tag.ts";

/**
 * A titled, indented group of `k-sidebar-item`s in a `k-sidebar`. In the sidebar's rail the title becomes a dot
 * and the items stay.
 *
 * @slot - the items
 * @fires k:before:toggle - before the header click collapses or expands the section; cancelable
 * @fires k:after:toggle - after the header click collapsed or expanded the section
 */
@customElement(K_SIDEBAR_SECTION)
export class KSidebarSection extends KallistoElement {
    static override styles = styles;

    @property() accessor label = "";
    @property({ type: Boolean, reflect: true }) accessor collapsible = false;
    @property({ type: Boolean, reflect: true }) accessor collapsed = false;

    #sidebarInfo = new ContextConsumer(this, SIDEBAR_CONTEXT);

    constructor() {
        super();
        new ProxyEvents(this, {
            getSource: () => this.renderRoot.querySelector(K_SECTION),
            before: { events: [KBeforeToggleEvent] },
            after: {
                events: [KAfterToggleEvent],
                beforeSend: (copy) => {
                    this.collapsed = copy.detail.state === TOGGLE_STATES.off;
                },
            },
        });
    }

    protected override render() {
        if (this.#sidebarInfo.value.rail)
            return html`<k-lite-frame flex="column" gap="line">${
                this.label
                    ? html`<div class="dot"
                          ><k-icon name="dot"></k-icon><span class="label">${this.label}</span
                          ><k-tooltip placement="end" text=${this.label}></k-tooltip
                      ></div>`
                    : nothing
            }<slot></slot></k-lite-frame>`;
        return html`<k-section
            indent
            label=${this.label}
            ?collapsible=${this.collapsible}
            ?collapsed=${this.collapsed}
            ><k-lite-frame flex="column" gap="line"><slot></slot></k-lite-frame
        ></k-section>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SIDEBAR_SECTION]: KSidebarSection;
    }
}
