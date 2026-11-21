import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KPageCloseSidebarEvent } from "../../core/events/page.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import "../frame/frame.ts";
import "../icon-button/icon-button.ts";
import { styles } from "./page.styles.ts";

/**
 * Page layout. Top to bottom: banner, header, subheader, then a row of sidebar | main column, then the
 * footer. The main column is main-header, the main area, and main-footer. Fills its parent's height, so
 * give the parent one. Every region but the main area only shows when slotted.
 * On mobile a slotted sidebar becomes a drawer on the inline end, opened by a menu button at the end of the header.
 * The drawer closes on Escape, on a click on the scrim, and on a `k:page:closesidebar` event from inside the page.
 *
 * @slot banner - full-width strip above everything
 * @slot header - top bar, with a bottom border
 * @slot subheader - full-width strip under the header
 * @slot sidebar - left column, usually a navigation menu such as `<k-sidebar>`
 * @slot main-header - above the main area
 * @slot - the main area; put a `<k-content>` in it to scroll
 * @slot main-footer - below the main area
 * @slot footer - full-width strip at the bottom
 */
@customElement("k-page")
export class KPage extends KallistoElement {
    static override styles = styles;

    /** Whether the sidebar drawer is showing. Only meaningful on mobile. */
    @property({ type: Boolean, reflect: true }) accessor sidebaropen = false;

    #deviceController = new DeviceController(this, {
        getDevice: () => this.device,
        getInheritedDevice: () => this.deviceInherited,
    });

    constructor() {
        super();
        this.addEventListener("keydown", (e: KeyboardEvent) => {
            if (e.key === "Escape" && this.sidebaropen) this.sidebaropen = false;
        });
        this.addEventListener(KPageCloseSidebarEvent.type, () => {
            this.sidebaropen = false;
        });
    }

    get #shouldUseSidebarDrawer() {
        return this.#deviceController.isMobile && this.hasSlotted("sidebar");
    }

    protected override willUpdate() {
        if (!this.#shouldUseSidebarDrawer) this.sidebaropen = false;
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        if (changed.has("sidebaropen") && !this.sidebaropen && changed.get("sidebaropen")) {
            this.renderRoot.querySelector<HTMLElement>(".menu")?.focus();
        }
    }

    protected override render() {
        const requestUpdate = () => this.requestUpdate();
        function renderSlot(name: string) {
            return html`<slot name=${name} @slotchange=${requestUpdate}></slot>`;
        }
        const useSidebarDrawer = this.#shouldUseSidebarDrawer;
        const showSidebarDrawer = useSidebarDrawer && this.sidebaropen;
        const hideSidebarDrawer = useSidebarDrawer && !this.sidebaropen;
        return html`
            <div part="banner" ?hidden=${!this.hasSlotted("banner")} ?inert=${showSidebarDrawer}>${renderSlot("banner")}</div>
            <header part="header" ?hidden=${!this.hasSlotted("header") && !useSidebarDrawer}>
                <div class="header-content" ?inert=${showSidebarDrawer}>${renderSlot("header")}</div>
                ${
                    useSidebarDrawer
                        ? html`<k-frame padding="line"><k-icon-button
                              class="menu"
                              icon=${this.sidebaropen ? "x" : "menu"}
                              label=${this.sidebaropen ? "Close menu" : "Open menu"}
                              @click=${() => (this.sidebaropen = !this.sidebaropen)}
                          ></k-icon-button></k-frame>`
                        : nothing
                }
            </header>
            <div part="subheader" ?hidden=${!this.hasSlotted("subheader")} ?inert=${showSidebarDrawer}>${renderSlot("subheader")}</div>
            <k-frame class="middle" flex="row">
                <slot name="sidebar" ?inert=${hideSidebarDrawer} @slotchange=${requestUpdate}></slot>
                <div class="scrim" part="scrim" ?hidden=${!showSidebarDrawer} @click=${() => (this.sidebaropen = false)}></div>
                <k-frame class="column" flex="column" ?inert=${showSidebarDrawer}>
                    <div part="main-header" ?hidden=${!this.hasSlotted("main-header")}>${renderSlot("main-header")}</div>
                    <main part="main"><slot></slot></main>
                    <div part="main-footer" ?hidden=${!this.hasSlotted("main-footer")}>${renderSlot("main-footer")}</div>
                </k-frame>
            </k-frame>
            <footer part="footer" ?hidden=${!this.hasSlotted("footer")} ?inert=${showSidebarDrawer}>${renderSlot("footer")}</footer>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-page": KPage;
    }
}
