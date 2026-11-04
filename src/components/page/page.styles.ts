import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";
import { BREAKPOINTS } from "../../core/responsive/breakpoints.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                ${INHERIT_TYPOGRAPHY}
                position: relative;
                display: flex;
                flex-direction: column;
                height: 100%;
                background: var(--k-color-background);
            }
            header {
                display: flex;
                align-items: center;
                border-bottom: var(--k-page-border-width) solid var(--k-color-border);
            }
            .header-content {
                flex: 1;
                min-width: 0;
            }
            .middle,
            .column {
                flex: 1;
            }
            .middle {
                min-height: 0;
            }
            ::slotted([slot="sidebar"]) {
                flex-shrink: 0;
            }
            main {
                display: flex;
                flex-direction: column;
                flex: 1;
                min-height: 0;
            }
            .scrim {
                position: absolute;
                inset: 0;
                z-index: calc(var(--k-drawer-z-index) - 1);
                background: var(--k-scrim-color);
            }
            @media screen and ${unsafeCSS(BREAKPOINTS.mobile)} {
                :host {
                    overflow: clip;
                }
                ::slotted([slot="sidebar"]) {
                    position: absolute;
                    inset-block: 0;
                    inset-inline-end: 0;
                    z-index: var(--k-drawer-z-index);
                    max-width: 85%;
                    background: var(--k-color-background);
                    border-inline-end: 0;
                    border-inline-start: var(--k-sidebar-border-width) solid var(--k-color-border);
                    translate: 100% 0;
                    visibility: hidden;
                    transition: translate 0.2s ease-out, visibility 0s 0.2s;
                }
                :host(:dir(rtl)) ::slotted([slot="sidebar"]) {
                    translate: -100% 0;
                }
                :host([sidebaropen]) ::slotted([slot="sidebar"]) {
                    translate: 0 0;
                    visibility: visible;
                    transition: translate 0.2s ease-out, visibility 0s;
                }
            }
            @media (prefers-reduced-motion: reduce) {
                ::slotted([slot="sidebar"]) {
                    transition: none !important;
                }
            }
        }
    `,
];
