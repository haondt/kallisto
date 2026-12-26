import { html, nothing, type PropertyValues } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ContextConsumer, ContextProvider } from "../../core/context.ts";
import {
    KAfterToggleEvent,
    KBeforeToggleEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
    TOGGLE_STATES,
} from "../../core/events/common.ts";
import { KPageCloseSidebarEvent, KPageRailSidebarEvent, KPageUnrailSidebarEvent } from "../../core/events/page.ts";
import { KSidebarActivatedEvent, KSidebarSelectEvent } from "../../core/events/sidebar.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import { K_PAGE } from "../page/page.tag.ts";
import "../sidebar-hr/sidebar-hr.ts";
import "../sidebar-item/sidebar-item.ts";
import "../sidebar-section/sidebar-section.ts";
import { SIDEBAR_CONTEXT } from "../../core/sidebar.ts";
import { PAGE_CONTEXT } from "../page/page-context.ts";
import { styles } from "./sidebar.styles.ts";
import { K_SIDEBAR } from "./sidebar.tag.ts";

export const SIDEBAR_GAPS = { line: "line", card: "card", panel: "panel" } as const;
export type SidebarGap = (typeof SIDEBAR_GAPS)[keyof typeof SIDEBAR_GAPS];

export const SIDEBAR_VARIANTS = { default: "default", seamless: "seamless" } as const;
export type SidebarVariant = (typeof SIDEBAR_VARIANTS)[keyof typeof SIDEBAR_VARIANTS];

/**
 * A column of `k-sidebar-item`s, optionally in `k-sidebar-section`s. It grows with its items and doesn't scroll: wrap it
 * in a `k-content` to scroll it, which a `k-page` does for its sidebar slot. With `rail` it narrows to icons; on small
 * screens it never does, since the page turns it into a drawer. In a `k-page`'s sidebar slot it follows the page's `rail`,
 * and asks the page to follow it when its own changes.
 *
 * @slot - the items
 * @fires k:before:toggle - before it narrows or widens, whether asked by the page or by a `k:trigger:*` event; cancelable
 * @fires k:after:toggle - after it narrowed or widened
 * @fires k:page:railsidebar - on its parent `k-page`, when it narrows, so the page follows
 * @fires k:page:unrailsidebar - on its parent `k-page`, when it widens, so the page follows
 * @fires k:page:closesidebar - on its parent `k-page`, when an item is clicked and its `k:before:select` was not cancelled, so the page closes its drawer
 */
@customElement(K_SIDEBAR)
export class KSidebar extends KallistoElement {
    static override styles = styles;

    /** Narrows the sidebar to a rail of icons. Ignored on small screens. */
    @property({ type: Boolean, reflect: true }) accessor rail = false;

    /** `seamless` removes the space around the entries. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: SidebarVariant = "default";

    /** The space between the entries. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor gap: SidebarGap = "line";

    /** Stops a click on an item from asking the page to close its drawer. */
    @property({ type: Boolean, reflect: true, attribute: "page:noclosesidebar" }) accessor pageNoCloseSidebar = false;

    #deviceController = new DeviceController(this);
    #sidebarContextProvider = new ContextProvider(this, SIDEBAR_CONTEXT);

    #hasAdoptedPageRail = false;

    constructor() {
        super();
        new ContextConsumer(this, PAGE_CONTEXT, (pageInfo) => pageInfo && this.#followPageRail(pageInfo.rail));
        this.addEventListener(KSidebarSelectEvent.type, this.#askPageToCloseSidebar);
        this.addEventListener(KSidebarActivatedEvent.type, this.#recordLastActivatedId);
        this.addDirectEventListener(KTriggerOnEvent.type, () => this.#changeRail(true));
        this.addDirectEventListener(KTriggerOffEvent.type, () => this.#changeRail(false));
        this.addDirectEventListener(KTriggerToggleEvent.type, () => this.#changeRail(!this.rail));
    }

    // Stopped here so anything in a sidebar around this one doesn't take it for its own.
    #recordLastActivatedId = this.createEventConsumer((e: KSidebarActivatedEvent) => {
        this.#sidebarContextProvider.publish({ ...this.#sidebarContextProvider.value, lastActivatedId: e.detail.id });
    });

    // Stopped here so anything in a sidebar around this one doesn't react to it.
    #askPageToCloseSidebar = this.createEventConsumer<KSidebarSelectEvent>(() => {
        if (!this.pageNoCloseSidebar && !this.isPassive)
            this.#parentPage?.dispatchEvent(new KPageCloseSidebarEvent(this));
    });

    get #parentPage() {
        return this.parentElement?.localName === K_PAGE ? this.parentElement : null;
    }

    get #railed() {
        return this.rail && !this.#deviceController.isMobile;
    }

    protected override willUpdate() {
        if (this.#sidebarContextProvider.value.rail !== this.#railed) {
            this.#sidebarContextProvider.publish({ ...this.#sidebarContextProvider.value, rail: this.#railed });
        }
    }

    // A sidebar moved to another page takes that page's value as its first.
    override deactivatedCallback() {
        super.deactivatedCallback();
        this.#hasAdoptedPageRail = false;
    }

    // The page's value is taken as it is the first time, without events, since nothing changed for anyone listening.
    #followPageRail(rail: boolean) {
        if (!this.#hasAdoptedPageRail) {
            this.#hasAdoptedPageRail = true;
            this.rail = rail;
        } else this.#changeRail(rail);
    }

    #changeRail(rail: boolean) {
        if (this.rail === rail) return;
        const state = rail ? TOGGLE_STATES.on : TOGGLE_STATES.off;
        if (!this.shouldProceed(new KBeforeToggleEvent(this, state))) return;
        this.rail = rail;
        this.dispatchEvent(new KAfterToggleEvent(this, state));
    }

    protected override updated(changed: PropertyValues) {
        super.updated(changed);
        if (changed.get("rail") === undefined) return;
        this.#parentPage?.dispatchEvent(
            this.rail ? new KPageRailSidebarEvent(this) : new KPageUnrailSidebarEvent(this),
        );
    }

    protected override render() {
        const spacing = this.variant === SIDEBAR_VARIANTS.seamless ? nothing : "article";
        return html`<k-lite-frame flex="column" spacing=${spacing} gap=${this.gap}><slot></slot></k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SIDEBAR]: KSidebar;
    }
}
