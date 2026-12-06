import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { SORT_DIRECTIONS, type SortDirection } from "../../core/events/common.ts";
import type { Wrap } from "../../core/layout.ts";
import { K_TH } from "./tag.ts";
import { styles } from "./th.styles.ts";
import "../icon/icon.ts";

/**
 * A header cell of a `k-table`. A sortable one sorts the table's rows by its column, or by the columns it spans, one
 * after the other.
 *
 * @slot - the content
 */
export const TH_PARTS = { sortButton: "sort" } as const;

export const TH_FILTER_ATTRIBUTES = {
    filterStrict: "filter:strict",
    filterRegex: "filter:regex",
    filterRegexStrict: "filter:regex:strict",
} as const;

@customElement(K_TH)
export class KTh extends KallistoElement {
    static override styles = styles;

    /** How many columns the cell spans. */
    @property({ type: Number, reflect: true }) accessor colspan = 1;
    /** How many rows the cell spans, within its `k-thead` or `k-tbody`. */
    @property({ type: Number, reflect: true }) accessor rowspan = 1;
    /** `nowrap` keeps the text in this column's cells on one line, so the table scrolls instead of wrapping it. */
    @property({ reflect: true }) accessor wrap: Wrap = "wrap";
    /** Gives this column the space the table has left over, instead of sharing it between the columns. */
    @property({ type: Boolean, reflect: true }) accessor grow = false;
    /** Shows the sort icon, and sorts the table when it is clicked. */
    @property({ type: Boolean, reflect: true }) accessor sortable = false;
    /** The direction the table is sorted in by this column. Only one column of a table sorts at a time. */
    @property({ reflect: true }) accessor sort: SortDirection | null = null;

    /** Shows only the rows whose cell in this column contains this text, ignoring case. See `filter:strict` for a bundle of rows. */
    @property({ reflect: true }) accessor filter: string | null = null;
    /** Like `filter`, but respects case, and a bundle of rows is shown only if all of its rows match. */
    @property({ reflect: true, attribute: TH_FILTER_ATTRIBUTES.filterStrict }) accessor filterStrict: string | null =
        null;
    /** Like `filter`, but the text is a regular expression that must match the whole value. */
    @property({ reflect: true, attribute: TH_FILTER_ATTRIBUTES.filterRegex }) accessor filterRegex: string | null =
        null;
    /** Like `filter:strict`, but the text is a regular expression that must match the whole value. */
    @property({ reflect: true, attribute: TH_FILTER_ATTRIBUTES.filterRegexStrict }) accessor filterRegexStrict:
        | string
        | null = null;

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "columnheader");
        this.#applyAriaSort();
    }

    protected override updated() {
        this.#applyAriaSort();
    }

    #applyAriaSort() {
        this.syncAttribute("aria-sort", this.sort ?? "none", this.sortable);
    }

    protected override render() {
        if (!this.sortable) return html`<div class="content"><slot></slot></div>`;
        const icon = this.sort === SORT_DIRECTIONS.descending ? "arrow-down-wide-narrow" : "arrow-down-narrow-wide";
        return html`<div class="content"
            ><button type="button" part=${TH_PARTS.sortButton}
                ><slot></slot><k-icon name=${icon}></k-icon
            ></button
        ></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TH]: KTh;
    }
}
