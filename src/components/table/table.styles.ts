import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { FADING_ATTRIBUTE, fade } from "../../core/scroll/edge-fade.ts";
import { cellPropertyCss } from "../td/cell.styles.ts";

export const TABLE_TRACKS_PROPERTY = "--_table-tracks";

const { borderWidth, columnBorderWidth, outerBorderWidth, outerRadius } = cellPropertyCss;
const tracksProperty = unsafeCSS(TABLE_TRACKS_PROPERTY);
const fadingAttribute = unsafeCSS(FADING_ATTRIBUTE);

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                ${borderWidth}: initial;
                ${columnBorderWidth}: initial;
                --_cell-align-items: initial;
                --_cell-justify-content: initial;
                ${outerBorderWidth}: initial;
                ${outerRadius}: initial;
                --_cell-text-align: initial;
                --_table-max-width: initial;
                display: block;
                min-width: 0;
                max-width: var(--_table-max-width);
            }
            :host([variant="table:borderless"]) {
                ${borderWidth}: 0;
            }
            :host([variant="grid"]) {
                ${columnBorderWidth}: var(--k-border-width);
                ${outerBorderWidth}: var(--k-border-width);
                ${outerRadius}: var(--k-card-border-radius);
                --_cell-justify-content: center;
                --_cell-text-align: center;
            }
            :host([variant="grid:borderless"]) {
                ${borderWidth}: 0;
                --_cell-justify-content: center;
                --_cell-text-align: center;
            }
            :host([align="start"]) {
                --_cell-align-items: flex-start;
                --_cell-text-align: start;
            }
            :host([align="end"]) {
                --_cell-align-items: flex-end;
                --_cell-text-align: end;
            }
            :host([align="center"]) {
                --_cell-align-items: center;
                --_cell-text-align: center;
            }
            :host([align="stretch"]) {
                --_cell-align-items: stretch;
            }
            :host([maxwidth="shrink"]) {
                width: fit-content;
                max-width: 100%;
            }
            :host([maxwidth="s"]) {
                --_table-max-width: var(--k-table-max-width-s);
            }
            :host([maxwidth="m"]) {
                --_table-max-width: var(--k-table-max-width-m);
            }
            :host([maxwidth="l"]) {
                --_table-max-width: var(--k-table-max-width-l);
            }
            :host([maxwidth="xl"]) {
                --_table-max-width: var(--k-table-max-width-xl);
            }
            :host([maxwidth="full"]) {
                --_table-max-width: none;
            }
            .scroller {
                overflow-x: auto;
                overflow-y: hidden;
            }
            ${fade(`.scroller[${FADING_ATTRIBUTE}]`, "x")}
            @media (pointer: fine) {
                .scroller[${fadingAttribute}] {
                    padding-bottom: var(--k-card-spacing);
                }
            }
            :host([noscroll]) .scroller {
                overflow: visible;
            }
            .grid {
                display: grid;
                grid-template-columns: var(${tracksProperty}, auto);
                width: 100%;
                min-width: min-content;
            }
            @media (pointer: coarse) {
                .scroller {
                    scrollbar-width: none;
                }
            }
        }
    `,
];
