// `wrap` on k-buttons and k-chips: `nowrap` is `flex="row"` on the frame they render, `wrap` is `flex="row-wrap"`. On k-tabs, k-code and
// k-th it keeps the content on one line.
export const WRAPS = { wrap: "wrap", nowrap: "nowrap" } as const;
export type Wrap = (typeof WRAPS)[keyof typeof WRAPS];

// `maxwidth` on k-content, k-table and k-field: `shrink` fits the contents, `full` has no limit, the rest are tokens.
export const MAX_WIDTHS = { shrink: "shrink", s: "s", m: "m", l: "l", xl: "xl", full: "full" } as const;
export type MaxWidth = (typeof MAX_WIDTHS)[keyof typeof MAX_WIDTHS];
