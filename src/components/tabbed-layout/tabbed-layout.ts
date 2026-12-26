import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import {
    KAfterSelectEvent,
    KBeforeSelectEvent,
    KTriggerSelectEvent,
    resolveTriggerSelectItem,
} from "../../core/events/common.ts";
import { ProxyEvents } from "../../core/events/proxy.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import { ElementObservers } from "../../core/observe.ts";
import { K_TAB } from "../tab/tab.tag.ts";
import { K_TABS } from "../tabs/tabs.tag.ts";
import "../tabs/tabs.ts";
import { styles } from "./tabbed-layout.styles.ts";
import { K_TABBED_LAYOUT } from "./tabbed-layout.tag.ts";

/** The `k-tabs` attributes that the layout passes on to its bar. */
const TABS_ATTRIBUTES = ["justify", "wrap", "sticky"] as const;

/**
 * A `k-tabs` bar over a panel. The panel shows whatever you slot under the active tab's `name`. Exactly one tab is
 * always active, unless there are no tabs.
 *
 * @slot - the `k-tab`s, as in `start`
 * @slot start - `k-tab`s at the start of the bar
 * @slot end - `k-tab`s pushed to the far end of the bar
 * @slot {name} - the content for the tab with that `name`
 * @fires k:before:select - before a tab is chosen; cancelable
 * @fires k:after:select - after a tab was chosen
 */
@customElement(K_TABBED_LAYOUT)
export class KTabbedLayout extends KallistoElement {
    static override styles = styles;

    @state() accessor active = "";

    constructor() {
        super();
        new ForwardAttributes(this, {
            target: () => this.renderRoot.querySelector(K_TABS),
            names: TABS_ATTRIBUTES,
        });
        new ElementObservers(this).observeHostMutations(
            { subtree: true, childList: true, attributes: true, attributeFilter: ["active", "name"] },
            () => this.#sync(),
        );
        new ProxyEvents(this, {
            getSource: () => this.#tabs,
            before: { events: [KBeforeSelectEvent] },
            after: { events: [KAfterSelectEvent] },
            trigger: {
                events: [KTriggerSelectEvent],
                // Resolve the item from the layout root, rather than the k-tabs root
                beforeSend: (copy) => resolveTriggerSelectItem(copy, this),
            },
        });
    }

    get #tabs() {
        return this.renderRoot.querySelector(K_TABS);
    }

    override activatedCallback() {
        super.activatedCallback();
        this.#sync();
    }

    // Reads attributes, not properties: this can run before the tabs are upgraded.
    #sync() {
        const tabs = [...this.querySelectorAll(`:scope > ${K_TAB}`)];
        const activeTab = tabs.find((tab) => tab.hasAttribute("active")) ?? tabs[0];
        for (const tab of tabs) tab.toggleAttribute("active", tab === activeTab);
        const name = activeTab?.getAttribute("name") ?? "";
        if (name !== this.active) this.active = name;
    }

    protected override render() {
        return html`<k-lite-frame flex="column" gap="card">
            <k-tabs part="tabs">
                <slot name="start" slot="start"></slot>
                <slot></slot>
                <slot name="end" slot="end"></slot>
            </k-tabs>
            ${this.active ? html`<div part="panel" role="tabpanel"><slot name=${this.active}></slot></div>` : nothing}
        </k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TABBED_LAYOUT]: KTabbedLayout;
    }
}
