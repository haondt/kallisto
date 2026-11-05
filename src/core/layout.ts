// `wrap` on k-buttons and k-chips: `nowrap` is `flex="row"` on the frame they render, `wrap` is `flex="row-wrap"`.
export const ROW_WRAPS = ["wrap", "nowrap"] as const;
export type RowWrap = (typeof ROW_WRAPS)[number];

// `maxwidth` on k-content, k-table and k-field: `shrink` fits the contents, `full` has no limit, the rest are tokens.
export const MAX_WIDTHS = ["shrink", "s", "m", "l", "xl", "full"] as const;
export type MaxWidth = (typeof MAX_WIDTHS)[number];
