import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { K_TBODY } from "./tag.ts";
import { styles } from "./tbody.styles.ts";

/**
 * The body rows of a `k-table`.
 *
 * @slot - the `k-tr` rows
 */
@customElement(K_TBODY)
export class KTbody extends KallistoElement {
    static override styles = styles;

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "rowgroup");
    }

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TBODY]: KTbody;
    }
}
