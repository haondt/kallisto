import { type CSSResult, css, unsafeCSS } from "lit";
import { CELL_PROPERTIES } from "./cell-properties.ts";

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

export const cellStyles = css`
    @layer k-component {
        :host {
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
            display: flex;
            flex-direction: column;
            align-items: var(--_cell-align-items, normal);
            justify-content: var(--_cell-justify-content, normal);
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
    }
`;
