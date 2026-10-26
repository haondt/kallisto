import { css, unsafeCSS } from "lit";
import { reset } from "./reset.ts";

export const baseStyles = css`
    @layer k-component {
        ${unsafeCSS(reset)}

        :host {
            box-sizing: border-box;
            font-family: var(--k-font-family);
            font-size: var(--k-text-font-size);
            font-weight: var(--k-text-font-weight);
            color: var(--k-color-text);
        }
        *,
        *::before,
        *::after {
            box-sizing: inherit;
        }
        /* The reset doesn't touch color: links and form controls would otherwise use the browser's. */
        a,
        button,
        input,
        select,
        textarea {
            color: inherit;
        }
        [hidden] {
            display: none !important;
        }
    }
`;
