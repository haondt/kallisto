import { css, unsafeCSS } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { COLORS } from "../../core/colors.ts";

const COLOR_RULES = unsafeCSS(
    Object.values(COLORS)
        .map((color) => `:host([color="${color}"]) { color: var(--k-color-${color}); }`)
        .join("\n"),
);

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                --_spinner-duration: var(--k-spinner-duration);
                --_spinner-vertical-align: var(--k-icon-vertical-align);
                display: inline-flex;
                flex: none;
                vertical-align: var(--_spinner-vertical-align);
                color: inherit;
            }
            ${COLOR_RULES}
            span {
                display: inline-flex;
                animation: k-spinner-spin var(--_spinner-duration) linear infinite;
            }
            @keyframes k-spinner-spin {
                to {
                    transform: rotate(360deg);
                }
            }
        }
    `,
];
