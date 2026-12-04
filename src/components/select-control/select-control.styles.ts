import { css, unsafeCSS } from "lit";
import { formStyles } from "../../core/form/styles.ts";
import { STATUS_CLASS } from "../../core/status.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

export const styles = [
    formStyles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                --_select-list-max-height: var(--k-select-control-list-max-height);
                --_select-chevron-color: var(--k-select-control-chevron-color);
                --_select-disabled-opacity: var(--k-disabled-opacity);
            }
            .anchor {
                position: relative;
            }
            .trigger {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--k-line-spacing);
                width: 100%;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                font: inherit;
                text-align: start;
                cursor: pointer;
            }
            :host([disabled]) .trigger {
                cursor: default;
            }
            .value {
                /* Leaves the end of the value clear of the overlaid status, without the status widening the control */
                padding-inline-end: var(--_status-width, 0px);
                margin-inline-end: calc(-1 * var(--_status-width, 0px));
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .value.empty {
                color: var(--k-color-text-weak);
            }
            .trigger k-icon {
                color: var(--_select-chevron-color);
            }
            .trigger k-icon {
                flex: none;
            }
            .${unsafeCSS(STATUS_CLASS)} {
                inset-inline-end: calc(var(--k-control-padding-x) + var(--k-icon-size) + var(--k-line-spacing));
            }
            .panel {
                overflow: hidden;
            }
            .list {
                display: flex;
                flex-direction: column;
                max-height: var(--_select-list-max-height);
                overflow-y: auto;
            }
            .search {
                margin: var(--k-line-spacing);
            }
            .option {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--k-line-spacing);
                flex: none;
                height: var(--k-menu-item-height);
                padding: 0 var(--k-control-padding-x);
                cursor: pointer;
            }
            .option.active {
                background: var(--k-color-background-strong);
            }
            .option[aria-selected="true"] {
                color: var(--k-color-accent);
            }
            .option[aria-disabled="true"] {
                opacity: var(--_select-disabled-opacity);
                cursor: default;
            }
            .option k-icon {
                visibility: hidden;
            }
            .option[aria-selected="true"] k-icon {
                visibility: visible;
            }
            .none {
                padding: var(--k-line-spacing) var(--k-control-padding-x);
                color: var(--k-color-text-weak);
            }
        }
    `,
];
