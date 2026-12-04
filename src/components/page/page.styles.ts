import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { DEVICES } from "../../core/responsive/devices.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";

/** Set on each sticky region by the page: how far from the viewport's top or bottom edge it sticks. */
export const STICKY_TOP = "--_sticky-top";
export const STICKY_BOTTOM = "--_sticky-bottom";
/** The classes of the elements the page's script and styles both pick out. */
export const PAGE_CLASSES = {
    sidebar: "sidebar",
    sidebarColumn: "sidebar-column",
    aside: "aside",
    middle: "middle",
    mainRow: "main-row",
} as const;
/** Set on a bar while it fades the content scrolling under it. */
export const BLENDED_CLASS = "blended";

const mobile = unsafeCSS(`:state(${DEVICES.mobile})`);
const document = unsafeCSS(':not([flow="fill"])');
const desktop = unsafeCSS(`:not(${mobile})`);
const narrowed = unsafeCSS(`[rail]${desktop.cssText}`);
const stickyTop = unsafeCSS(STICKY_TOP);
const stickyBottom = unsafeCSS(STICKY_BOTTOM);
const sidebar = unsafeCSS(`.${PAGE_CLASSES.sidebar}`);
const sidebarColumn = unsafeCSS(`.${PAGE_CLASSES.sidebarColumn}`);
const aside = unsafeCSS(`.${PAGE_CLASSES.aside}`);
const middle = unsafeCSS(`.${PAGE_CLASSES.middle}`);
const mainRow = unsafeCSS(`.${PAGE_CLASSES.mainRow}`);
const blended = unsafeCSS(`.${BLENDED_CLASS}`);

// Where the regions that stay in view sit, spaced out so that one can be fitted between them. They only order the
// page's own regions: the drawer is in the top layer, above all of them.
const BAR_LAYER = 10;
const MAIN_DOCK_LAYER = 20;
const SIDE_COLUMN_LAYER = 30;

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                --_viewport-height: var(--k-page-viewport-height);
                ${stickyTop}: initial;
                ${stickyBottom}: initial;
                --_drawer-offset: initial;
                --_header-border-width: var(--k-page-border-width);
                --_sidebar-edge-border-width: var(--k-page-sidebar-border-width);
                --_sidebar-divider-width: var(--k-page-sidebar-border-width);
                --_sidebar-scrollbar-width: var(--k-page-sidebar-scrollbar-width);
                ${INHERIT_TYPOGRAPHY}
                display: flex;
                flex-direction: column;
                min-width: 0;
                isolation: isolate;
                background: var(--k-color-background);
            }
            :host([flow="fill"]) {
                position: absolute;
                inset: 0;
            }
            :host(${document}) {
                position: relative;
                min-height: var(--_viewport-height);
            }
            :host([variant="seamless:sidebar"]) {
                --_sidebar-edge-border-width: 0;
            }
            :host([variant="seamless"]) {
                --_header-border-width: 0;
                --_sidebar-edge-border-width: 0;
            }
            header {
                display: flex;
                align-items: center;
                border-bottom: var(--_header-border-width) solid var(--k-color-border);
            }
            /* The line goes under the subheader when there is one. */
            header:has(~ [part="subheader"]:not([hidden])) {
                border-bottom: 0;
            }
            [part="subheader"] {
                border-bottom: var(--_header-border-width) solid var(--k-color-border);
            }
            .header-content {
                flex: 1;
                min-width: 0;
            }
            ${middle},
            .column,
            ${mainRow} {
                flex: 1;
            }
            ${middle},
            ${mainRow} {
                min-height: 0;
            }
            ${sidebar},
            ${aside} {
                flex: none;
            }
            :host(${desktop}) ${sidebar} {
                display: flex;
                flex-direction: column;
                min-height: 0;
            }
            ${sidebarColumn} {
                display: flex;
                flex-direction: column;
                flex: 1;
                height: 100%;
                min-height: 0;
            }
            /* On the column, not the sidebar, so the line runs the full height of the row however short or stuck the sidebar is. */
            :host(${desktop}) ${sidebar}:not([hidden]) + .column {
                border-inline-start: var(--_sidebar-edge-border-width) solid var(--k-color-border);
            }
            .sidebar-content {
                scrollbar-width: var(--_sidebar-scrollbar-width);
            }
            ${aside} {
                width: auto;
            }
            /* The column is as wide as the sidebar, not as the header or footer. */
            [part="sidebar-header"],
            [part="sidebar-footer"] {
                contain: inline-size;
                padding: var(--k-card-spacing);
            }
            [part="sidebar-header"] {
                border-bottom: var(--_sidebar-divider-width) solid var(--k-color-border);
            }
            [part="sidebar-footer"] {
                border-top: var(--_sidebar-divider-width) solid var(--k-color-border);
            }
            /* Both slots of a pair share one cell, so the region is as tall as the taller of the two whichever shows. */
            [part="sidebar-header"],
            .swap {
                display: grid;
                grid-template-columns: minmax(0, 1fr);
            }
            [part="sidebar-header"] > *,
            .swap > * {
                grid-area: 1 / 1;
            }
            .railed {
                visibility: hidden;
            }
            .rail-toggle {
                display: block;
            }
            /* Laid out like a sidebar item: full width, icon then text, in the page's text weight. */
            .rail-toggle::part(button) {
                display: flex;
                align-items: center;
                gap: var(--k-line-spacing);
                width: 100%;
                font-weight: var(--k-text-font-weight);
                text-align: start;
            }
            :host(:dir(rtl)) .rail-toggle k-icon {
                transform: scaleX(-1);
            }
            :host(${narrowed}) [part="sidebar-header"],
            :host(${narrowed}) .swap {
                overflow: hidden;
                white-space: nowrap;
            }
            :host(${narrowed}) .expanded {
                visibility: hidden;
            }
            :host(${narrowed}) .railed {
                visibility: visible;
            }
            /* No width but one line, so the button keeps its height and the text stays readable to assistive technology. */
            :host(${narrowed}) .rail-toggle .text {
                flex: none;
                width: 0;
                overflow: hidden;
                white-space: nowrap;
            }
            /* Nothing in the main area outranks the page's own regions. */
            main {
                display: flex;
                flex-direction: column;
                flex: 1;
                min-width: 0;
                min-height: 0;
                isolation: isolate;
            }

            :host(${document}) [part="header"],
            :host(${document}) [part="subheader"],
            :host(${document}) [part="main-header"],
            :host(${document}) [part="main-dock"],
            :host(${document}) [part="dock"] {
                position: sticky;
                z-index: ${BAR_LAYER};
                background: var(--k-color-background);
            }
            .sentinel {
                height: 0;
            }
            :host(${document}) [part="header"]${blended},
            :host(${document}) [part="subheader"]${blended},
            :host(${document}) [part="main-header"]${blended} {
                box-shadow: var(--k-blend-box-shadow);
                clip-path: var(--k-blend-clip-path);
            }
            :host(${document}) [part="main-dock"]${blended},
            :host(${document}) [part="dock"]${blended} {
                box-shadow: var(--k-blend-box-shadow);
                clip-path: var(--k-blend-clip-path-bottom);
            }
            :host(${document}) [part="header"] {
                top: 0;
            }
            :host(${document}) [part="subheader"],
            :host(${document}) [part="main-header"] {
                top: var(${stickyTop}, 0px);
            }
            /* Above the dock, which comes after it, so the dock's fade doesn't cover it. */
            :host(${document}) [part="main-dock"] {
                z-index: ${MAIN_DOCK_LAYER};
                bottom: var(${stickyBottom}, 0px);
            }
            :host(${document}) [part="dock"] {
                bottom: 0;
            }
            /* Above the bars, so their fades don't cover the sidebar and aside, which fade on their own. */
            :host(${document}${desktop}) ${sidebar},
            :host(${document}${desktop}) ${aside} {
                position: sticky;
                z-index: ${SIDE_COLUMN_LAYER};
                top: var(${stickyTop}, 0px);
                align-self: flex-start;
                max-height: max(
                    0px,
                    calc(var(--_viewport-height) - var(${stickyTop}, 0px) - var(${stickyBottom}, 0px))
                );
            }

            :host(${mobile}) ${aside} {
                display: none;
            }
            /* The drawer is the part of the sidebar's dialog, which is in the top layer and fixed to the window. */
            :host(${mobile}) ${sidebar}::part(dialog) {
                --_drawer-offset: 100%;
                inset-block: 0;
                inset-inline: auto 0;
                height: 100%;
                max-height: none;
                max-width: 85%;
                margin: 0;
                background: var(--k-color-background);
                border-inline-start: var(--_sidebar-divider-width) solid var(--k-color-border);
                translate: var(--_drawer-offset) 0;
                transition:
                    translate 0.2s ease-out,
                    display 0.2s allow-discrete,
                    overlay 0.2s allow-discrete;
            }
            :host(${mobile}:dir(rtl)) ${sidebar}::part(dialog) {
                --_drawer-offset: -100%;
            }
            :host(${mobile}) ${sidebar}[open]::part(dialog) {
                translate: 0 0;
            }
            @starting-style {
                :host(${mobile}) ${sidebar}[open]::part(dialog) {
                    translate: var(--_drawer-offset) 0;
                }
            }
            @media (prefers-reduced-motion: reduce) {
                ${sidebar}::part(dialog) {
                    transition: none !important;
                }
            }
        }
    `,
];
