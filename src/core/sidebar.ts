import { css } from "lit";

/** The sidebar marks an element `spaced` when it sets a group apart from what follows. The frame's line gap is already there. */
export const sidebarGap = css`
    :host([spaced]) {
        margin-bottom: calc(var(--k-sidebar-group-spacing) - var(--k-line-spacing));
    }
`;
