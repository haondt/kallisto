// `wrap` on k-buttons and k-chips: `nowrap` is `flex="row"` on the frame they render, `wrap` is `flex="row-wrap"`.
export const ROW_WRAPS = ["wrap", "nowrap"] as const;
export type RowWrap = (typeof ROW_WRAPS)[number];
