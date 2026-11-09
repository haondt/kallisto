// `wrap` on k-buttons and k-chips: `nowrap` is `flex="row"` on the frame they render, `wrap` is `flex="row-wrap"`.
export const ROW_WRAPS = { wrap: "wrap", nowrap: "nowrap" } as const;
export type RowWrap = (typeof ROW_WRAPS)[keyof typeof ROW_WRAPS];

// `maxwidth` on k-content, k-table and k-field: `shrink` fits the contents, `full` has no limit, the rest are tokens.
export const MAX_WIDTHS = { shrink: "shrink", s: "s", m: "m", l: "l", xl: "xl", full: "full" } as const;
export type MaxWidth = (typeof MAX_WIDTHS)[keyof typeof MAX_WIDTHS];
