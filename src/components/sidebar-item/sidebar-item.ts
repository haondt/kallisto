import { html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import { styles } from "./sidebar-item.styles.ts";

@customElement("k-sidebar-item")
export class KSidebarItem extends KallistoElement {
    static override styles = styles;

    @property() accessor href = "";
    @property({ type: Boolean, reflect: true }) accessor active = false;

    protected override render() {
        const current = this.active ? "page" : nothing;
        return this.href
            ? html`<a part="link" href=${this.href} aria-current=${current}><slot></slot></a>`
            : html`<button part="link" type="button" aria-current=${current}><slot></slot></button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-sidebar-item": KSidebarItem;
    }
}
