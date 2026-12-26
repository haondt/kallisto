import { type CSSResult, css, unsafeCSS } from "lit";
import { SORT_DIRECTIONS } from "../../core/events/common.ts";
import { STICKY_BARS_HEIGHT, STICKY_DOCKS_HEIGHT } from "../../core/scroll/offset.ts";
import { TABLE_ATTRIBUTES } from "./attributes.ts";
import { CELL_PROPERTIES } from "./cell-properties.ts";
import { SORT_BUTTON_ATTRIBUTE } from "./sort-button.ts";
import { K_TABLE, K_TBODY, K_TD, K_TH, K_THEAD, K_TR } from "./table.tag.ts";

export const cellPropertyCss = Object.fromEntries(
    Object.entries(CELL_PROPERTIES).map(([name, customProperty]) => [name, unsafeCSS(customProperty)]),
) as Record<keyof typeof CELL_PROPERTIES, CSSResult>;

const {
    row,
    column,
    rowSpan,
    columnSpan,
    wrap,
    border,
    borderWidth,
    columnBorderWidth,
    topBorderWidth,
    leftBorderWidth,
    radiusTopLeft,
    radiusTopRight,
    radiusBottomRight,
    radiusBottomLeft,
} = cellPropertyCss;

const TABLE = `:where(${K_TABLE})`;
const GRID_TABLE = `:where(${K_TABLE}:is([variant="grid"], [variant="grid:borderless"]))`;
const GROUPS = `:where(${K_THEAD}, ${K_TBODY})`;
const ROWS = `:where(${K_TR})`;
const CELLS = `:where(${K_TD}, ${K_TH})`;
const HEADERS = `:where(${K_TH})`;
const SORTABLE_HEADERS = `:where(${K_TH}[${TABLE_ATTRIBUTES.sortable}])`;
const UNSORTED_HEADERS = `${K_TH}:not([${TABLE_ATTRIBUTES.sort}="${SORT_DIRECTIONS.ascending}"]):not([${TABLE_ATTRIBUTES.sort}="${SORT_DIRECTIONS.descending}"])`;
const UNSORTED_SORT_BUTTONS = `:where(${UNSORTED_HEADERS}) > :where([${SORT_BUTTON_ATTRIBUTE}])`;

export const tableCellStyles = css`
    @layer k-component {
        ${unsafeCSS(`${TABLE} > ${GROUPS}, ${TABLE} > ${GROUPS} > ${ROWS}`)} {
            display: contents;
        }
        ${unsafeCSS(`${TABLE} > ${GROUPS}, ${TABLE} > ${GROUPS} > ${ROWS}, ${TABLE} > ${GROUPS} > ${ROWS} > ${CELLS}`)} {
            scroll-margin-top: var(${unsafeCSS(STICKY_BARS_HEIGHT)}, 0px);
            scroll-margin-bottom: var(${unsafeCSS(STICKY_DOCKS_HEIGHT)}, 0px);
        }
        ${unsafeCSS(`${TABLE} > ${GROUPS} > ${ROWS} > ${CELLS}`)} {
            ${row}: initial;
            ${column}: initial;
            ${rowSpan}: initial;
            ${columnSpan}: initial;
            ${topBorderWidth}: initial;
            ${leftBorderWidth}: initial;
            ${radiusTopLeft}: initial;
            ${radiusTopRight}: initial;
            ${radiusBottomRight}: initial;
            ${radiusBottomLeft}: initial;
            ${wrap}: initial;
            box-sizing: border-box;
            display: block;
            --_cell-padding: var(--k-line-spacing);
            ${border}: var(--k-color-border);
            grid-row: var(${row}, auto) / span var(${rowSpan}, 1);
            grid-column: var(${column}, auto) / span var(${columnSpan}, 1);
            padding: var(--_cell-padding);
            border-right: var(${columnBorderWidth}, 0) solid var(--k-color-border);
            border-top: var(${topBorderWidth}, 0) solid var(--k-color-border);
            border-left: var(${leftBorderWidth}, 0) solid var(--k-color-border);
            border-radius: var(${radiusTopLeft}, 0) var(${radiusTopRight}, 0) var(${radiusBottomRight}, 0)
                var(${radiusBottomLeft}, 0);
            text-align: var(--_cell-text-align, inherit);
            white-space: var(${wrap}, inherit);
            border-bottom: var(${borderWidth}, var(--k-border-width)) solid var(${border});
        }
        ${unsafeCSS(`${TABLE} > ${GROUPS} > ${ROWS} > ${HEADERS}`)} {
            font-weight: 500;
            color: var(--k-color-title);
        }
        ${unsafeCSS(`${GRID_TABLE} > ${GROUPS} > ${ROWS} > ${CELLS}`)} {
            display: flex;
            flex-direction: column;
            align-items: var(--_cell-align-items, normal);
            justify-content: var(--_cell-justify-content, normal);
        }
        ${unsafeCSS(`${TABLE} > ${GROUPS} > ${ROWS} > ${SORTABLE_HEADERS}`)} {
            display: flex;
            flex-direction: row;
            align-items: center;
            gap: calc(var(--k-line-spacing) / 2);
            justify-content: var(--_cell-align-items, var(--_cell-justify-content, normal));
        }
        ${unsafeCSS(`${TABLE} > ${GROUPS} > ${ROWS} > ${UNSORTED_SORT_BUTTONS}`)} {
            --_icon-button-color-override: var(--k-color-border);
        }
        ${unsafeCSS(`${TABLE} :where(${K_THEAD}, ${K_TBODY}, ${K_TR}, ${K_TH}, ${K_TD})[hidden]`)} {
            display: none !important;
        }
    }
`;
