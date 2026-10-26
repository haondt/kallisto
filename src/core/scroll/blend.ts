import { css, unsafeCSS } from "lit";

/**
 * Makes `selector` stick to an edge of its scroller and fade the content that scrolls under it, instead of cutting
 * it off: a shadow in the background colour, clipped so it only bleeds away from the edge. With `margin`, it keeps
 * one blend height of room on the other side, so the fade doesn't cover content at rest.
 */
export function blend(
    selector: string,
    { edge = "top", margin = false }: { edge?: "top" | "bottom"; margin?: boolean } = {},
) {
    const clip = edge === "top" ? css`var(--k-blend-clip-path)` : css`var(--k-blend-clip-path-bottom)`;
    const away = edge === "top" ? "margin-bottom" : "margin-top";
    return css`
        ${unsafeCSS(selector)} {
            position: sticky;
            ${unsafeCSS(edge)}: 0;
            z-index: 1;
            background-color: var(--k-color-background);
            box-shadow: var(--k-blend-box-shadow);
            clip-path: ${clip};
            ${margin ? css`${unsafeCSS(away)}: var(--k-blend-height);` : css``}
        }
    `;
}
