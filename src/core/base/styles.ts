import { css, unsafeCSS } from "lit";
import { STICKY_BARS_HEIGHT, STICKY_DOCKS_HEIGHT } from "../scroll/offset.ts";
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
        :host,
        :where(*) {
            scroll-margin-top: var(${unsafeCSS(STICKY_BARS_HEIGHT)}, 0px);
            scroll-margin-bottom: var(${unsafeCSS(STICKY_DOCKS_HEIGHT)}, 0px);
        }
        :host([hidden]),
        [hidden] {
            display: none !important;
        }
    }
`;
