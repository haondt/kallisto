import { css, unsafeCSS } from "lit";
import { reset } from "./reset.ts";

/** For a container that takes its text from what it sits in, not from the tokens. Goes inside `:host`. */
export const INHERIT_TYPOGRAPHY = css`
    font: inherit;
    color: inherit;
`;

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
        /* Chrome turns the legacy align attribute into text-align, so align="end" would right-align the text. */
        :host([align]) {
            text-align: inherit;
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
