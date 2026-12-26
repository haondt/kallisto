import { html, nothing, type PropertyValues } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ContextProvider } from "../../core/context.ts";
import type { KBeforeOffEvent } from "../../core/events/common.ts";
import { KPageCloseSidebarEvent, KPageRailSidebarEvent, KPageUnrailSidebarEvent } from "../../core/events/page.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { ElementObservers } from "../../core/observe.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import { findScrollingAncestors, getVisibleBoxOf } from "../../core/scroll/dom.ts";
import { STICKY_BARS_HEIGHT, STICKY_DOCKS_HEIGHT } from "../../core/scroll/offset.ts";
import "../button/button.ts";
import "../content/content.ts";
import "../dialog/dialog.ts";
import "../icon/icon.ts";
import "../icon-button/icon-button.ts";
import "../tooltip/tooltip.ts";
import type { Releasable } from "../../core/releasable.ts";
import { BLENDED_CLASS, PAGE_CLASSES, STICKY_BOTTOM, STICKY_TOP, styles } from "./page.styles.ts";
import { K_PAGE } from "./page.tag.ts";
import { PAGE_CONTEXT } from "./page-context.ts";

export const PAGE_FLOWS = { document: "document", fill: "fill" } as const;
export type PageFlow = (typeof PAGE_FLOWS)[keyof typeof PAGE_FLOWS];

export const PAGE_VARIANTS = { default: "default", seamlessSidebar: "seamless:sidebar", seamless: "seamless" } as const;
export type PageVariant = (typeof PAGE_VARIANTS)[keyof typeof PAGE_VARIANTS];

const MEASURED_PARTS = ["header", "subheader", "main-header", "main-dock", "dock"] as const;
// Regions that scroll into and out of view above and below the rows holding a sidebar and aside, taking room from them.
const SCROLLING_PARTS = ["banner", "footer", "main-footer"] as const;

/**
 * Page layout. Top to bottom: banner, header, subheader, then a row of sidebar | main column, then the
 * footer and the dock. The main column is main-header, a row of the main area | aside, main-footer and
 * main-dock. Every region but the main area only shows when slotted.
 *
 * With `flow="document"` the page is as tall as its content, and the document scrolls. The header, subheader,
 * main-header, main-dock and dock stay in view, and so do the sidebar and aside, below and above them. With
 * `flow="fill"` the page fills its nearest positioned ancestor, and only the content in the main area scrolls.
 *
 * The sidebar and the aside scroll on their own, with a fade at an edge that has more to scroll to. The sidebar has a
 * header and a footer that stay in view, and with `rail` it shows the rail header and footer in place of them.
 *
 * On mobile a slotted sidebar becomes a drawer on the inline end, opened by a menu button at the end of the header.
 * The drawer is a modal dialog: it closes on Escape, on a click on the backdrop, and on a `k:page:closesidebar` event
 * from inside the page.
 * A `k:page:railsidebar` or `k:page:unrailsidebar` event from inside the page sets `rail`.
 *
 * @slot banner - full-width strip above everything
 * @slot header - top bar, with a bottom border
 * @slot subheader - full-width strip under the header
 * @slot sidebar - left of the main area
 * @slot sidebar-header - above the sidebar, which scrolls beneath it
 * @slot sidebar-rail-header - in place of `sidebar-header` in the rail, which keeps the header's height; empty unless slotted
 * @slot sidebar-footer - below the sidebar
 * @slot sidebar-rail-footer - in place of `sidebar-footer` in the rail, which keeps the footer's height; empty unless slotted
 * @slot main-header - above the main area
 * @slot - the main area; with `flow="fill"`, put a `<k-content>` in it to scroll
 * @slot aside - beside the main area, hidden on mobile
 * @slot main-footer - below the main area
 * @slot main-dock - below the main footer
 * @slot footer - full-width strip at the bottom
 * @slot dock - full-width strip below the footer
 * @csspart dock - the strip below the footer
 * @csspart main-dock - the region below the main footer
 */
@customElement(K_PAGE)
export class KPage extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor flow: PageFlow = "document";
    /** `seamless:sidebar` removes the sidebar's border on the side facing the main area. `seamless` also removes the header's. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: PageVariant = "default";
    /** Whether the sidebar drawer is showing. Only meaningful on mobile. */
    @property({ type: Boolean, reflect: true }) accessor sidebaropen = false;
    /** Shows the `sidebar-rail-*` slots in place of the sidebar's header and footer. Ignored on small screens. */
    @property({ type: Boolean, reflect: true }) accessor rail = false;
    /** Shows the button that toggles `rail`, in the sidebar's footer. */
    @property({ type: Boolean, reflect: true }) accessor railtoggle = false;
    /** Turns off the fade at an edge of the sidebar and the aside that has more to scroll to. */
    @property({ type: Boolean, reflect: true }) accessor nofade = false;

    #pageInfoProvider = new ContextProvider(this, PAGE_CONTEXT);
    #elementObservers = new ElementObservers(this);
    // The watcher of each stuck region, with the margin and scroller it was made for.
    #blendWatchers = new Map<string, { key: string; watch: Releasable }>();
    #blendScroller: Element | null = null;
    #visibleScrollingParts = new Set<string>();
    #scrollWatch: Releasable | null = null;

    #deviceController: DeviceController = new DeviceController(this);

    constructor() {
        super();
        new LanguageController(this);
        this.addEventListener(KPageCloseSidebarEvent.type, this.#closeSidebarOnRequest);
        this.addEventListener(KPageRailSidebarEvent.type, this.#railSidebarOnRequest);
        this.addEventListener(KPageUnrailSidebarEvent.type, this.#unrailSidebarOnRequest);
    }

    // Stopped here so a page around this one doesn't follow a request meant for this one.
    #closeSidebarOnRequest = this.createEventConsumer<KPageCloseSidebarEvent>(() => {
        this.sidebaropen = false;
    });

    #railSidebarOnRequest = this.createEventConsumer<KPageRailSidebarEvent>(() => {
        this.rail = true;
    });

    #unrailSidebarOnRequest = this.createEventConsumer<KPageUnrailSidebarEvent>(() => {
        this.rail = false;
    });

    // Before the sidebar asks for it, so that it takes the page's value as its first, without a change.
    override connectedCallback() {
        this.#publishRail();
        super.connectedCallback();
    }

    #publishRail() {
        if (this.#pageInfoProvider.value?.rail !== this.rail) this.#pageInfoProvider.publish({ rail: this.rail });
    }

    get #shouldUseSidebarDrawer(): boolean {
        return this.#deviceController.isMobile && this.hasSlotted("sidebar");
    }

    protected override willUpdate() {
        if (!this.#shouldUseSidebarDrawer) this.sidebaropen = false;
        this.#publishRail();
    }

    protected override firstUpdated(changed: PropertyValues) {
        super.firstUpdated(changed);
        for (const part of MEASURED_PARTS) {
            const region = this.renderRoot.querySelector(`[part="${part}"]`);
            if (region) this.#elementObservers.observeSize(region, this.#setStickyOffsets);
        }
        for (const row of this.renderRoot.querySelectorAll(`.${PAGE_CLASSES.middle}, .${PAGE_CLASSES.mainRow}`)) {
            this.#elementObservers.observeSize(row, this.#setStickyOffsets);
        }
        for (const part of SCROLLING_PARTS) {
            const region = this.renderRoot.querySelector(`[part="${part}"]`);
            if (region)
                this.#elementObservers.observeVisibility(region, (isVisible) =>
                    this.#setScrollingPartVisible(part, isVisible),
                );
        }
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        if (changed.has("flow") || changed.has("nofade")) this.#setStickyOffsets();
    }

    // The drawer's dialog is passive, so it only asks to close, and the page answers. Stopped here so a page around
    // this one doesn't hear it.
    #closeSidebarOnDialogRequest = this.createDirectEventConsumer<KBeforeOffEvent>(() => {
        this.sidebaropen = false;
    });

    // Only a visible banner or footer takes room from a row, so the page watches its scroller only while one is.
    #setScrollingPartVisible(part: string, isVisible: boolean) {
        if (isVisible) this.#visibleScrollingParts.add(part);
        else this.#visibleScrollingParts.delete(part);
        const shouldWatchScroll = this.#visibleScrollingParts.size > 0;
        if (shouldWatchScroll && !this.#scrollWatch) {
            this.#scrollWatch = this.#elementObservers.observeScroll(
                this.#getScroller() ?? this.ownerDocument,
                this.#setStickyOffsets,
            );
        } else if (!shouldWatchScroll && this.#scrollWatch) {
            this.#scrollWatch.release();
            this.#scrollWatch = null;
        }
        this.#setStickyOffsets();
    }

    #getHeight(selector: string) {
        return this.renderRoot.querySelector<HTMLElement>(selector)?.offsetHeight ?? 0;
    }

    #getScroller() {
        return findScrollingAncestors(this).next().value ?? null;
    }

    // The room a row can't use of what the page scrolls in: above it while it sits lower than where its sticky region
    // stops, and below it once its end is on screen.
    #getUnusableRoom(selector: string, stuckTop: number, stuckBottom: number) {
        const row = this.renderRoot.querySelector<HTMLElement>(selector);
        if (!row || !this.#visibleScrollingParts.size) return { above: 0, below: 0 };
        const scroller = this.#getScroller();
        const visible = scroller
            ? getVisibleBoxOf(scroller)
            : { top: 0, bottom: this.ownerDocument.documentElement.clientHeight };
        const box = row.getBoundingClientRect();
        return {
            above: Math.max(0, box.top - (visible.top + stuckTop)),
            below: Math.max(0, visible.bottom - stuckBottom - box.bottom),
        };
    }

    // A stuck region fades the content scrolling under it, so it is only blended while its sentinel, which sits where the
    // content under it begins (below a top region, above a bottom one), is past the line the region stops at.
    #setBlended(part: string, edge: "top" | "bottom", stopsAt: number, height: number, scroller: Element | null) {
        const region = this.renderRoot.querySelector<HTMLElement>(`[part="${part}"]`);
        const sentinel = edge === "top" ? region?.nextElementSibling : region?.previousElementSibling;
        const key =
            region && sentinel && height && !this.nofade && this.flow !== "fill" ? `${edge}:${stopsAt + height}` : "";
        const watcher = this.#blendWatchers.get(part);
        if (watcher?.key === key && this.#blendScroller === scroller) return;
        watcher?.watch.release();
        this.#blendWatchers.delete(part);
        region?.classList.remove(BLENDED_CLASS);
        if (!key || !region || !sentinel) return;
        const margin = `${-(stopsAt + height)}px`;
        const watch = this.#elementObservers.observeIntersection(
            sentinel,
            (entry) => {
                const root = entry.rootBounds;
                const isPast =
                    edge === "top"
                        ? entry.boundingClientRect.top < (root?.top ?? 0)
                        : entry.boundingClientRect.top > (root?.bottom ?? 0);
                region.classList.toggle(BLENDED_CLASS, !entry.isIntersecting && isPast);
            },
            { root: scroller, rootMargin: edge === "top" ? `${margin} 0px 0px 0px` : `0px 0px ${margin} 0px` },
        );
        this.#blendWatchers.set(part, { key, watch });
    }

    #setStickyOffset(selector: string, top?: number, bottom?: number) {
        const region = this.renderRoot.querySelector<HTMLElement>(selector);
        if (top !== undefined) region?.style.setProperty(STICKY_TOP, `${top}px`);
        if (bottom !== undefined) region?.style.setProperty(STICKY_BOTTOM, `${bottom}px`);
    }

    // Each sticky region stops below what is stuck above it and above what is stuck below it. A sidebar or aside also
    // stops above what is in view under its row, such as the footer, so the row's end can't push it up, and keeps
    // clear of the room above its row, such as the banner, that it hasn't scrolled past.
    #setStickyOffsets = () => {
        const header = this.#getHeight('[part="header"]');
        const subheader = this.#getHeight('[part="subheader"]');
        const mainHeader = this.#getHeight('[part="main-header"]');
        const mainDock = this.#getHeight('[part="main-dock"]');
        const dock = this.#getHeight('[part="dock"]');
        const sidebarRoom = this.#getUnusableRoom(`.${PAGE_CLASSES.middle}`, header + subheader, 0);
        const asideRoom = this.#getUnusableRoom(`.${PAGE_CLASSES.mainRow}`, header + subheader + mainHeader, 0);
        const sidebarBottom = Math.max(dock, sidebarRoom.below) + sidebarRoom.above;
        const asideBottom = Math.max(mainDock + dock, asideRoom.below) + asideRoom.above;
        const scroller = this.#getScroller();
        if (this.#blendScroller !== scroller) {
            for (const watcher of this.#blendWatchers.values()) watcher.watch.release();
            this.#blendWatchers.clear();
        }
        this.#setBlended("header", "top", 0, header, scroller);
        this.#setBlended("subheader", "top", header, subheader, scroller);
        this.#setBlended("main-header", "top", header + subheader, mainHeader, scroller);
        this.#setBlended("main-dock", "bottom", dock, mainDock, scroller);
        this.#setBlended("dock", "bottom", 0, dock, scroller);
        this.#blendScroller = scroller;
        this.#setStickyOffset('[part="subheader"]', header);
        this.#setStickyOffset('[part="main-header"]', header + subheader);
        this.#setStickyOffset('[part="main-dock"]', undefined, dock);
        this.#setStickyOffset(`.${PAGE_CLASSES.sidebar}`, header + subheader, sidebarBottom);
        this.#setStickyOffset(`.${PAGE_CLASSES.aside}`, header + subheader + mainHeader, asideBottom);
        const main = this.renderRoot.querySelector<HTMLElement>("main");
        const isFill = this.flow === "fill";
        main?.style.setProperty(STICKY_BARS_HEIGHT, isFill ? "0px" : `${header + subheader + mainHeader}px`);
        main?.style.setProperty(STICKY_DOCKS_HEIGHT, isFill ? "0px" : `${mainDock + dock}px`);
    };

    #toggleRail = () => {
        this.rail = !this.rail;
    };

    protected override render() {
        const requestUpdate = () => this.requestUpdate();
        function renderSlot(name: string) {
            return html`<slot name=${name} @slotchange=${requestUpdate}></slot>`;
        }
        const useSidebarDrawer = this.#shouldUseSidebarDrawer;
        const hasSidebar = this.hasSlotted("sidebar");
        const isDesktop = !this.#deviceController.isMobile;
        const isRailed = this.rail && isDesktop;
        const showRailToggle = this.railtoggle && isDesktop;
        const railToggleLabel = t(msg(isRailed ? "pageExpandSidebar" : "pageCollapseSidebar"));
        const sidebarColumn = html`<div class=${PAGE_CLASSES.sidebarColumn}>
            <div part="sidebar-header" ?hidden=${!this.hasSlotted("sidebar-header") && !this.hasSlotted("sidebar-rail-header")}>
                <div class="expanded">${renderSlot("sidebar-header")}</div>
                <div class="railed">${renderSlot("sidebar-rail-header")}</div>
            </div>
            <k-content class="sidebar-content" maxwidth="full" layout="fill" ?nofade=${this.nofade}>${renderSlot("sidebar")}</k-content>
            <div part="sidebar-footer" ?hidden=${!this.hasSlotted("sidebar-footer") && !this.hasSlotted("sidebar-rail-footer") && !showRailToggle}>
                <div class="swap">
                    <div class="expanded">${renderSlot("sidebar-footer")}</div>
                    <div class="railed">${renderSlot("sidebar-rail-footer")}</div>
                </div>
                ${
                    showRailToggle
                        ? html`<k-button class="rail-toggle" variant="plain" color="text" @click=${this.#toggleRail}>
                            <k-icon name=${isRailed ? "arrow-right-to-line" : "arrow-left-to-line"}></k-icon>
                            <span class="text">${railToggleLabel}</span>
                            ${isRailed ? html`<k-tooltip anchor=".rail-toggle" placement="end" text=${railToggleLabel}></k-tooltip>` : nothing}
                        </k-button>`
                        : nothing
                }
            </div>
        </div>`;
        return html`
            <div part="banner" ?hidden=${!this.hasSlotted("banner")}>${renderSlot("banner")}</div>
            <header part="header" ?hidden=${!this.hasSlotted("header") && !useSidebarDrawer}>
                <div class="header-content">${renderSlot("header")}</div>
                ${
                    useSidebarDrawer
                        ? html`<k-lite-frame padding="line"><k-icon-button
                              class="menu"
                              icon="menu"
                              label=${t(msg("pageOpenMenu"))}
                              @click=${() => (this.sidebaropen = true)}
                          ></k-icon-button></k-lite-frame>`
                        : nothing
                }
            </header>
            <div class="sentinel" aria-hidden="true"></div>
            <div part="subheader" ?hidden=${!this.hasSlotted("subheader")}>${renderSlot("subheader")}</div>
            <div class="sentinel" aria-hidden="true"></div>
            <k-lite-frame class=${PAGE_CLASSES.middle} flex="row">
                ${
                    useSidebarDrawer
                        ? html`<k-dialog
                              class=${PAGE_CLASSES.sidebar}
                              data-k-passive
                              dismissible
                              label=${t(msg("pageMenu"))}
                              ?open=${this.sidebaropen}
                              @k:before:off=${this.#closeSidebarOnDialogRequest}
                          >${sidebarColumn}</k-dialog>`
                        : html`<div class=${PAGE_CLASSES.sidebar} ?hidden=${!hasSidebar}>${sidebarColumn}</div>`
                }
                <k-lite-frame class="column" flex="column">
                    <div part="main-header" ?hidden=${!this.hasSlotted("main-header")}>${renderSlot("main-header")}</div>
                    <div class="sentinel" aria-hidden="true"></div>
                    <k-lite-frame class=${PAGE_CLASSES.mainRow} flex="row">
                        <main part="main"><slot></slot></main>
                        <k-content class=${PAGE_CLASSES.aside} maxwidth="full" layout="fill" ?hidden=${!this.hasSlotted("aside")} ?nofade=${this.nofade}>${renderSlot("aside")}</k-content>
                    </k-lite-frame>
                    <div part="main-footer" ?hidden=${!this.hasSlotted("main-footer")}>${renderSlot("main-footer")}</div>
                    <div class="sentinel" aria-hidden="true"></div>
                    <div part="main-dock" ?hidden=${!this.hasSlotted("main-dock")}>${renderSlot("main-dock")}</div>
                </k-lite-frame>
            </k-lite-frame>
            <footer part="footer" ?hidden=${!this.hasSlotted("footer")}>${renderSlot("footer")}</footer>
            <div class="sentinel" aria-hidden="true"></div>
            <div part="dock" ?hidden=${!this.hasSlotted("dock")}>${renderSlot("dock")}</div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_PAGE]: KPage;
    }
}
