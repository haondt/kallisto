// `wrap` on k-buttons and k-chips: `nowrap` is `flex="row"` on the frame they render, `wrap` is `flex="row-wrap"`.
export const rowWraps = ["wrap", "nowrap"] as const;
export type RowWrap = (typeof rowWraps)[number];
