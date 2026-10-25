import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import "../sidebar-hr/sidebar-hr.ts";
import { KSidebarItem } from "../sidebar-item/sidebar-item.ts";
import { styles } from "./sidebar.styles.ts";

@customElement("k-sidebar")
export class KSidebar extends KallistoElement {
    static override styles = styles;

    override connectedCallback() {
        super.connectedCallback();
        this.addEventListener("click", this.onClick);
    }

    override disconnectedCallback() {
        this.removeEventListener("click", this.onClick);
        super.disconnectedCallback();
    }

    protected override render() {
        return html`<nav part="nav"><slot></slot></nav>`;
    }

    private onClick = (e: MouseEvent) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const item = e.composedPath().find((n): n is KSidebarItem => n instanceof KSidebarItem);
        if (!item) return;

        const proceed = this.dispatchEvent(
            new CustomEvent("k:select", { detail: { item }, bubbles: true, composed: true, cancelable: true }),
        );
        if (!proceed) return;
        for (const other of this.querySelectorAll("k-sidebar-item")) other.active = other === item;
    };
}

declare global {
    interface HTMLElementTagNameMap {
        "k-sidebar": KSidebar;
    }
    interface HTMLElementEventMap {
        "k:select": CustomEvent<{ item: KSidebarItem }>;
    }
}
