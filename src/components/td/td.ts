import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { K_TD } from "./tag.ts";
import { styles } from "./td.styles.ts";

/**
 * A cell of a `k-table`.
 *
 * @slot - the content
 */
@customElement(K_TD)
export class KTd extends KallistoElement {
    static override styles = styles;

    /** How many columns the cell spans. */
    @property({ type: Number, reflect: true }) accessor colspan = 1;
    /** How many rows the cell spans, within its `k-thead` or `k-tbody`. */
    @property({ type: Number, reflect: true }) accessor rowspan = 1;

    /** What sorting compares, instead of the cell's text. */
    @property({ reflect: true }) accessor value: string | null = null;

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "cell");
    }

    protected override render() {
        return html`<div class="content"><slot></slot></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TD]: KTd;
    }
}
