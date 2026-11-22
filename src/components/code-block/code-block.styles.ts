import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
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
            pre {
                flex: 1 1 auto;
                min-height: 0;
                margin: var(--k-card-border-radius);
                padding: max(0px, calc(var(--k-card-spacing) - var(--k-card-border-radius)));
                overflow-x: auto;
                font-family: var(--k-monospace-fonts);
                font-size: var(--k-hint-font-size);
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
            .wrapped .text {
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
                position: absolute;
                top: var(--k-line-spacing);
                right: var(--k-line-spacing);
                display: flex;
                align-items: center;
                background: var(--k-color-background-strong);
                border-radius: var(--k-border-radius);
            }

            ${syntaxStyles}
        }
    `,
];
