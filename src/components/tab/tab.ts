import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { styles } from "./tab.styles.ts";
import { K_TAB } from "./tab.tag.ts";

@customElement(K_TAB)
export class KTab extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor name = "";
    @property() accessor href = "";
    @property({ type: Boolean, reflect: true }) accessor active = false;

    protected override render() {
        const selected = this.active ? "true" : "false";
        return this.href
            ? html`<a part="tab" role="tab" href=${this.href} aria-selected=${selected} aria-current=${this.active ? "page" : nothing}><slot></slot></a>`
            : html`<button part="tab" role="tab" type="button" aria-selected=${selected}><slot></slot></button>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TAB]: KTab;
    }
}
