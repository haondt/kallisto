import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { WRAPS } from "../../core/layout.ts";
import { syntaxStyles } from "../../core/prism/syntax.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: flex;
                flex-direction: column;
                min-width: 0;
                min-height: 0;
                --_header-background: var(--k-code-block-label-background);
                --_label-color: var(--k-code-block-label-color);
            }
            .box {
                position: relative;
                display: flex;
                flex-direction: column;
                flex: 1 1 auto;
                min-height: 0;
                background: var(--k-color-background-strong);
                border-radius: var(--k-card-border-radius);
            }
            .header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: var(--k-card-spacing);
                min-height: var(--k-control-height);
                padding-inline: var(--k-card-spacing);
                color: var(--_label-color);
                background: var(--_header-background);
                border-radius: var(--k-card-border-radius) var(--k-card-border-radius) 0 0;
            }
            .label {
                min-width: 0;
                overflow: hidden;
                white-space: nowrap;
                text-overflow: ellipsis;
            }
            .filename {
                font-family: var(--k-monospace-fonts);
            }
            pre {
                flex: 1 1 auto;
                min-height: 0;
                margin: var(--k-card-border-radius);
                padding: max(0px, calc(var(--k-card-spacing) - var(--k-card-border-radius)));
                overflow-x: auto;
                font-family: var(--k-monospace-fonts);
                font-size: var(--k-code-font-size);
                font-weight: var(--k-code-font-weight);
                color: var(--k-color-syntax-name);
                line-height: 1.5;
                tab-size: 4;
                counter-reset: line;
            }
            .line {
                display: block;
            }
            .text {
                display: block;
                min-height: 1lh;
                white-space: pre;
            }
            :host([wrap="${unsafeCSS(WRAPS.wrap)}"]) .text {
                white-space: pre-wrap;
                overflow-wrap: anywhere;
            }
            .numbered .line {
                display: grid;
                grid-template-columns: calc(var(--_digits) * 1ch) 1fr;
                column-gap: var(--k-card-spacing);
            }
            .numbered .line::before {
                counter-increment: line;
                content: counter(line);
                content: counter(line) / "";
                text-align: right;
                color: var(--k-color-text-weak);
                user-select: none;
            }

            .controls {
                display: flex;
                align-items: center;
            }
            .in-corner {
                position: absolute;
                top: var(--k-line-spacing);
                right: var(--k-line-spacing);
                background: var(--k-color-background-strong);
                border-radius: var(--k-border-radius);
            }

            ${syntaxStyles}
        }
    `,
];
