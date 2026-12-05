import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { K_TR } from "./tag.ts";
import { styles } from "./tr.styles.ts";

/**
 * A row of a `k-table`.
 *
 * @slot - the `k-th` and `k-td` cells
 */
@customElement(K_TR)
export class KTr extends KallistoElement {
    static override styles = styles;

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "row");
    }

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TR]: KTr;
    }
}
