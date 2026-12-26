import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { resolveElementReferences } from "../../core/dom/element-reference.ts";
import {
    KAfterSelectEvent,
    KBeforeSelectEvent,
    KTriggerSelectEvent,
    type SelectState,
} from "../../core/events/common.ts";
import type { Wrap } from "../../core/layout.ts";
import { EdgeFade } from "../../core/scroll/edge-fade.ts";
import { KTab } from "../tab/tab.ts";
import { styles } from "./tabs.styles.ts";
import { K_TABS } from "./tabs.tag.ts";

export const TABS_JUSTIFIES = ["start", "center", "end", "stretch"] as const;
export type TabsJustify = (typeof TABS_JUSTIFIES)[number];

@customElement(K_TABS)
export class KTabs extends KallistoElement {
    static override styles = styles;

    constructor() {
        super();
        new EdgeFade(this, () => this.renderRoot.querySelector("div"), "x");
        this.addEventListener("click", this.#selectClickedTab);
        this.addDirectEventListener(KTriggerSelectEvent.type, this.#selectRequestedTabs);
    }

    @property({ reflect: true, emptyMeansOmitted: true }) accessor wrap: Wrap = "nowrap";
    @property({ type: Boolean, reflect: true }) accessor multi = false;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor justify: TabsJustify = "start";
    @property({ type: Boolean, reflect: true }) accessor sticky = false;

    protected override render() {
        return html`<div part="tabs" role="tablist"><slot name="start"></slot><span class="lead"></span><slot></slot><span class="spacer"></span><slot name="end"></slot></div>`;
    }

    get #tabs() {
        return [...this.renderRoot.querySelectorAll("slot")]
            .flatMap((slot) => slot.assignedElements({ flatten: true }))
            .filter((element): element is KTab => element instanceof KTab);
    }

    #selectClickedTab = (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const tab = e.composedPath().find((n): n is KTab => n instanceof KTab);
        if (!tab) return;
        this.#selectTab(tab, this.multi && tab.active ? "inactive" : "active");
    };

    #selectRequestedTabs = (e: KTriggerSelectEvent) => {
        const { item, state: desiredState = "active" } = e.detail;
        if (!this.multi && desiredState === "inactive") return;
        const ownTabs = this.#tabs;
        const tabs = resolveElementReferences(this, item).filter((element): element is KTab =>
            ownTabs.includes(element as KTab),
        );
        for (const tab of this.multi ? tabs : tabs.slice(0, 1)) this.#selectTab(tab, desiredState);
    };

    #selectTab(tab: KTab, desiredState: SelectState) {
        if (tab.active === (desiredState === "active")) return;
        if (!this.shouldProceed(new KBeforeSelectEvent(this, tab, desiredState))) return;
        if (this.multi) {
            tab.active = desiredState === "active";
        } else {
            for (const other of this.#tabs) other.active = other === tab;
        }
        this.dispatchEvent(new KAfterSelectEvent(this, tab, desiredState));
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TABS]: KTabs;
    }
}
