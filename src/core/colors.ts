// The colours a component's `color` attribute accepts, each a theme colour token.
export const COLORS = ["text-strong", "text", "text-weak", "primary", "accent", "danger", "success", "secret"] as const;
export type Color = (typeof COLORS)[number];
