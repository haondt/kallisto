import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KAfterSortEvent, KBeforeSortEvent, SORT_DIRECTIONS, type SortDirection } from "../../core/events/common.ts";
import { matcher } from "../../core/form/validity.ts";
import type { MaxWidth } from "../../core/layout.ts";
import { WRAPS } from "../../core/layout.ts";
import { getRangeFrom } from "../../core/math.ts";
import { ElementObservers } from "../../core/observe.ts";
import { EdgeFade } from "../../core/scroll/edge-fade.ts";
import { K_TBODY } from "../tbody/tag.ts";
import { CELL_PROPERTIES } from "../td/cell-properties.ts";
import { K_TD } from "../td/tag.ts";
import { K_TH } from "../th/tag.ts";
import { KTh, TH_FILTER_ATTRIBUTES, TH_PARTS } from "../th/th.ts";
import { K_THEAD } from "../thead/tag.ts";
import { K_TR } from "../tr/tag.ts";
import { type GridLayout, placeCells } from "./layout.ts";
import { styles, TABLE_TRACKS_PROPERTY } from "./table.styles.ts";
import { K_TABLE } from "./tag.ts";
import { readCellValue } from "./value.ts";

const TABLE_ATTRIBUTES = {
    colspan: "colspan",
    rowspan: "rowspan",
    wrap: "wrap",
    grow: "grow",
    sort: "sort",
    value: "value",
    filter: "filter",
} as const;

function readSpan(element: Element, name: string) {
    return Math.max(1, Number.parseInt(element.getAttribute(name) ?? "", 10) || 1);
}
type Cell = { element: HTMLElement; colspan: number; rowspan: number };
type RowGroup = { element: HTMLElement; rows: HTMLElement[]; firstRowNumber: number };
type RowspanMatch = "all" | "any";
type ColumnFilter = { columns: number[]; test: (value: string) => boolean; rowspanMatch: RowspanMatch };

const collator = new Intl.Collator(undefined, { numeric: true });
function getChildrenNamed(element: Element, ...names: string[]) {
    return [...element.children].filter((child) => names.includes(child.localName));
}

function getNextSortDirection(direction: SortDirection | null) {
    if (direction === null) return SORT_DIRECTIONS.ascending;
    return direction === SORT_DIRECTIONS.ascending ? SORT_DIRECTIONS.descending : null;
}

function setStyleIf(style: CSSStyleDeclaration, name: string, condition: boolean, value: string) {
    if (condition) style.setProperty(name, value);
    else style.removeProperty(name);
}

export const TABLE_VARIANTS = {
    table: "table",
    tableBorderless: "table:borderless",
    grid: "grid",
    gridBorderless: "grid:borderless",
} as const;
export type TableVariant = (typeof TABLE_VARIANTS)[keyof typeof TABLE_VARIANTS];
export const TABLE_ALIGNS = { start: "start", end: "end", center: "center", stretch: "stretch" } as const;
export type TableAlign = (typeof TABLE_ALIGNS)[keyof typeof TABLE_ALIGNS];

/**
 * A table. Its rows are `k-thead` and `k-tbody` groups of `k-tr`s of `k-th` and `k-td` cells, laid out on a grid so
 * that cells can span columns and rows. The table scrolls sideways when it is wider than its parent, and fades at its
 * ends.
 *
 * @slot - the `k-thead` and `k-tbody` elements
 */
@customElement(K_TABLE)
export class KTable extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor variant: TableVariant = "table";
    @property({ reflect: true }) accessor maxWidth: MaxWidth = "full";
    /** Where the content of every cell sits across the cell. */
    @property({ reflect: true }) accessor align: TableAlign | null = null;
    /** Turns off the sideways scroll and its fade. */
    @property({ type: Boolean, reflect: true }) accessor noscroll = false;

    #observer = new ElementObservers(this).observeHostMutations(
        {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true,
            attributeFilter: ["hidden", ...Object.values(TABLE_ATTRIBUTES)],
        },
        () => this.#update(),
    );
    #gridLayout: GridLayout<Cell> | null = null;
    #rowGroups: RowGroup[] = [];
    #unsortedRows = new Map<HTMLElement, HTMLElement[]>();
    #rowsHiddenByFilter = new WeakSet<HTMLElement>();

    constructor() {
        super();
        new EdgeFade(
            this,
            () => this.renderRoot.querySelector(".scroller"),
            "x",
            () => !this.noscroll,
        );
        this.addEventListener("click", this.#cycleSortOfClickedHeader);
    }

    get #headers() {
        return (this.#gridLayout?.cells ?? [])
            .map(({ cell }) => cell.element)
            .filter((element): element is KTh => element instanceof KTh);
    }

    #cycleSortOfClickedHeader = (e: MouseEvent) => {
        const path = e.composedPath();
        if (!path.some((node) => node instanceof Element && node.getAttribute("part") === TH_PARTS.sortButton)) return;
        const header = path.find((node): node is KTh => node instanceof KTh);
        if (!header || !this.#headers.includes(header)) return;
        const direction = getNextSortDirection(header.sort);
        if (!this.shouldProceed(new KBeforeSortEvent(this, header, direction))) return;
        for (const other of this.#headers) other.sort = other === header ? direction : null;
        this.dispatchEvent(new KAfterSortEvent(this, header, direction));
    };

    override reconnectedCallback() {
        super.reconnectedCallback();
        this.setDefaultAttribute("role", "table");
    }

    protected override firstUpdated() {
        this.#update();
    }

    #update() {
        this.#applyLayout();
        this.#applySort();
        this.#applyFilter();
        this.#applyBorders();
        this.#observer.takeRecords();
    }

    #applyLayout() {
        const grid = this.renderRoot.querySelector<HTMLElement>(".grid");
        if (!grid) return;
        let rowsBefore = 0;
        this.#rowGroups = getChildrenNamed(this, K_THEAD, K_TBODY).map((element) => {
            const rows = getChildrenNamed(element, K_TR) as HTMLElement[];
            const rowGroup = { element: element as HTMLElement, rows, firstRowNumber: rowsBefore + 1 };
            rowsBefore += rows.length;
            return rowGroup;
        });
        const layout = placeCells(
            this.#rowGroups.map(({ rows }) =>
                rows.map((row) =>
                    getChildrenNamed(row, K_TH, K_TD).map((element) => ({
                        element: element as HTMLElement,
                        colspan: readSpan(element, TABLE_ATTRIBUTES.colspan),
                        rowspan: readSpan(element, TABLE_ATTRIBUTES.rowspan),
                    })),
                ),
            ),
        );
        this.#gridLayout = layout;
        function getHeaderColumns(isMarked: (header: Element) => boolean) {
            return new Set(
                layout.cells.flatMap(({ cell, column, columnSpan }) =>
                    cell.element.localName === K_TH && isMarked(cell.element) ? getRangeFrom(column, columnSpan) : [],
                ),
            );
        }
        const headerRows = new Set(
            this.#rowGroups.flatMap((rowGroup) =>
                rowGroup.element.localName === K_THEAD
                    ? getRangeFrom(rowGroup.firstRowNumber, rowGroup.rows.length)
                    : [],
            ),
        );
        const nowrapColumns = getHeaderColumns((header) => header.getAttribute(TABLE_ATTRIBUTES.wrap) === WRAPS.nowrap);
        const growColumns = getHeaderColumns((header) => header.hasAttribute(TABLE_ATTRIBUTES.grow));
        const columnTracks = getRangeFrom(1, layout.columnCount).map((column) =>
            growColumns.has(column) ? "minmax(min-content, 1fr)" : "auto",
        );
        grid.style.setProperty(TABLE_TRACKS_PROPERTY, columnTracks.join(" "));
        for (const { cell, row, column, rowSpan, columnSpan } of layout.cells) {
            const style = cell.element.style;
            const isNowrap = getRangeFrom(column, columnSpan).some((spannedColumn) => nowrapColumns.has(spannedColumn));
            setStyleIf(style, CELL_PROPERTIES.wrap, isNowrap, "nowrap");
            style.setProperty(CELL_PROPERTIES.row, String(row));
            style.setProperty(CELL_PROPERTIES.column, String(column));
            style.setProperty(CELL_PROPERTIES.rowSpan, String(rowSpan));
            style.setProperty(CELL_PROPERTIES.columnSpan, String(columnSpan));
            setStyleIf(style, CELL_PROPERTIES.border, headerRows.has(row), "var(--k-color-border-strong)");
        }
    }

    #applySort() {
        if (this.isPassive) return;
        const { ascending, descending } = SORT_DIRECTIONS;
        const sort = TABLE_ATTRIBUTES.sort;
        const header = this.querySelector(`${K_TH}[${sort}=${ascending}], ${K_TH}[${sort}=${descending}]`);
        if (!header && !this.#unsortedRows.size) return;
        this.#restoreUnsortedRows();
        if (header) this.#sortBy(header);
        this.#observer.takeRecords();
        this.#applyLayout();
    }

    #applyBorders() {
        const layout = this.#gridLayout;
        if (!layout) return;
        let firstVisibleRow = 0;
        let lastVisibleRow = 0;
        for (const rowGroup of this.#rowGroups)
            for (const [i, row] of rowGroup.rows.entries()) {
                if (row.hidden) continue;
                if (!firstVisibleRow) firstVisibleRow = rowGroup.firstRowNumber + i;
                lastVisibleRow = rowGroup.firstRowNumber + i;
            }
        const outerBorderWidth = `var(${CELL_PROPERTIES.outerBorderWidth}, 0px)`;
        const outerRadius = `var(${CELL_PROPERTIES.outerRadius}, 0px)`;
        for (const { cell, row, rowSpan, column, columnSpan } of layout.cells) {
            const style = cell.element.style;
            const top = row === firstVisibleRow;
            const bottom = row + rowSpan - 1 === lastVisibleRow;
            const left = column === 1;
            const right = column + columnSpan - 1 === layout.columnCount;
            setStyleIf(style, CELL_PROPERTIES.borderWidth, bottom, outerBorderWidth);
            setStyleIf(style, CELL_PROPERTIES.columnBorderWidth, right, outerBorderWidth);
            setStyleIf(style, CELL_PROPERTIES.topBorderWidth, top, outerBorderWidth);
            setStyleIf(style, CELL_PROPERTIES.leftBorderWidth, left, outerBorderWidth);
            setStyleIf(style, CELL_PROPERTIES.radiusTopLeft, top && left, outerRadius);
            setStyleIf(style, CELL_PROPERTIES.radiusTopRight, top && right, outerRadius);
            setStyleIf(style, CELL_PROPERTIES.radiusBottomRight, bottom && right, outerRadius);
            setStyleIf(style, CELL_PROPERTIES.radiusBottomLeft, bottom && left, outerRadius);
        }
    }

    #applyFilter() {
        const layout = this.#gridLayout;
        if (!layout) return;
        const filters = layout.cells.flatMap(({ cell, column, columnSpan }) => {
            if (cell.element.localName !== K_TH) return [];
            const columns = getRangeFrom(column, columnSpan);
            const cellFilters: ColumnFilter[] = [];
            function addFilter(
                attribute: string,
                makeTest: (text: string) => ((value: string) => boolean) | null | undefined,
                rowspanMatch: RowspanMatch,
            ) {
                const text = cell.element.getAttribute(attribute);
                const test = text ? makeTest(text) : null;
                if (test) cellFilters.push({ columns, test, rowspanMatch });
            }
            addFilter(
                TABLE_ATTRIBUTES.filter,
                (text) => {
                    const lower = text.toLowerCase();
                    return (value) => value.toLowerCase().includes(lower);
                },
                "any",
            );
            addFilter(TH_FILTER_ATTRIBUTES.filterStrict, (text) => (value) => value.includes(text), "all");
            function makeRegexTest(ignoreCase: boolean) {
                return (text: string) => {
                    const pattern = matcher(text, ignoreCase);
                    return pattern && ((value: string) => pattern.test(value));
                };
            }
            addFilter(TH_FILTER_ATTRIBUTES.filterRegex, makeRegexTest(true), "any");
            addFilter(TH_FILTER_ATTRIBUTES.filterRegexStrict, makeRegexTest(false), "all");
            return cellFilters;
        });
        for (const rowGroup of this.#rowGroups) {
            if (rowGroup.element.localName !== K_TBODY) continue;
            const lastRowOfRowGroup = rowGroup.firstRowNumber + rowGroup.rows.length - 1;
            for (const { firstRow, lastRow } of layout.bundles) {
                if (firstRow < rowGroup.firstRowNumber || lastRow > lastRowOfRowGroup) continue;
                const rows = getRangeFrom(firstRow, lastRow - firstRow + 1);
                const isShown = filters.every(({ columns, test, rowspanMatch }) => {
                    const matches = rows.map((row) =>
                        columns.every((column) => test(readCellValue(layout.at(row, column)?.cell.element))),
                    );
                    return rowspanMatch === "all" ? matches.every(Boolean) : matches.some(Boolean);
                });
                for (const row of rows) {
                    const element = rowGroup.rows[row - rowGroup.firstRowNumber];
                    if (!element) continue;
                    if (!isShown) {
                        if (!element.hidden) this.#rowsHiddenByFilter.add(element);
                        element.hidden = true;
                    } else if (this.#rowsHiddenByFilter.delete(element)) element.hidden = false;
                }
            }
        }
    }

    #restoreUnsortedRows() {
        for (const [body, unsortedRows] of this.#unsortedRows) {
            const rows = getChildrenNamed(body, K_TR);
            body.append(
                ...unsortedRows.filter((row) => row.parentElement === body),
                ...rows.filter((row) => !unsortedRows.includes(row as HTMLElement)),
            );
        }
        this.#unsortedRows.clear();
        this.#observer.takeRecords();
        this.#applyLayout();
    }

    #sortBy(header: Element) {
        const layout = this.#gridLayout;
        const headerPlacement = layout?.cells.find(({ cell }) => cell.element === header);
        if (!layout || !headerPlacement) return;
        const directionSign = header.getAttribute(TABLE_ATTRIBUTES.sort) === SORT_DIRECTIONS.descending ? -1 : 1;
        const sortColumns = getRangeFrom(headerPlacement.column, headerPlacement.columnSpan);
        for (const rowGroup of this.#rowGroups) {
            if (rowGroup.element.localName !== K_TBODY) continue;
            const lastRowOfRowGroup = rowGroup.firstRowNumber + rowGroup.rows.length - 1;
            const bundles = layout.bundles
                .filter(({ firstRow, lastRow }) => firstRow >= rowGroup.firstRowNumber && lastRow <= lastRowOfRowGroup)
                .map(({ firstRow, lastRow }) => ({
                    rows: rowGroup.rows.slice(
                        firstRow - rowGroup.firstRowNumber,
                        lastRow - rowGroup.firstRowNumber + 1,
                    ),
                    keys: sortColumns.map((column) => readCellValue(layout.at(firstRow, column)?.cell.element)),
                }));
            bundles.sort((a, b) => {
                for (const [i, key] of a.keys.entries()) {
                    const order = collator.compare(key, b.keys[i] ?? "");
                    if (order) return order * directionSign;
                }
                return 0;
            });
            this.#unsortedRows.set(rowGroup.element, [...rowGroup.rows]);
            rowGroup.element.append(...bundles.flatMap(({ rows }) => rows));
        }
    }

    protected override render() {
        return html`<div class="scroller"><div class="grid"><slot @slotchange=${() => this.#applyLayout()}></slot></div></div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TABLE]: KTable;
    }
}
