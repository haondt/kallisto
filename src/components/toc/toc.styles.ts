import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { LITE_FRAME_STYLES } from "../frame/frame.lite.ts";
import { TOC_STATES } from "./states.ts";

const empty = unsafeCSS(`:state(${TOC_STATES.empty})`);

export const styles = [
    KallistoElement.styles,
    LITE_FRAME_STYLES,
    css`
        @layer k-component {
            :host {
                --_depth: initial;
                --_toc-width: var(--k-toc-width);
                display: block;
                width: var(--_toc-width);
            }
            :host([hidden]),
            :host(${empty}) {
                display: none;
            }
            .label {
                font-size: var(--k-subtitle-font-size);
                font-weight: var(--k-subtitle-font-weight);
                color: var(--k-color-subtitle);
            }
            ul {
                box-shadow: inset var(--k-border-width) 0 0 0 var(--k-color-border);
            }
            a {
                display: block;
                padding-top: calc(var(--k-line-spacing)/2);
                padding-bottom: calc(var(--k-line-spacing)/2);
                padding-left: calc(var(--k-card-spacing) + var(--_depth, 0) * var(--k-card-spacing));
                box-shadow: inset var(--k-border-width) 0 0 0 transparent;
                transition: box-shadow var(--k-hover-transition-duration-leave) var(--k-hover-transition-timing);
            }
            a:hover {
                color: var(--k-color-text);
                box-shadow: inset var(--k-border-width) 0 0 0 var(--k-color-text);
                transition-duration: var(--k-hover-transition-duration-enter);
            }
            a[aria-current] {
                color: var(--k-color-accent);
                box-shadow: inset var(--k-border-width) 0 0 0 var(--k-color-accent);
            }
        }
    `,
];
