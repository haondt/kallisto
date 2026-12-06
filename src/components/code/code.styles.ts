import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { WRAPS } from "../../core/layout.ts";
import { syntaxStyles } from "../../core/prism/syntax.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                display: inline;
                font-size: inherit;
                color: inherit;
            }
            code {
                font-family: var(--k-monospace-fonts);
                font-weight: var(--k-code-font-weight);
                font-size: var(--k-code-font-size);
                padding: var(--k-code-padding-y) var(--k-code-padding-x);
                border-radius: var(--k-code-border-radius);
                background-color: var(--k-color-background-strong);
            }
            :host([wrap="${unsafeCSS(WRAPS.nowrap)}"]) code {
                white-space: nowrap;
            }
            :host([language]:not([language=""])) code {
                color: var(--k-color-syntax-name);
            }
            ${syntaxStyles}
        }
    `,
];
