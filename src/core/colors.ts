// The colours a component's `color` attribute accepts, each a theme colour token.
export const COLORS = {
    textStrong: "text-strong",
    text: "text",
    textWeak: "text-weak",
    primary: "primary",
    accent: "accent",
    danger: "danger",
    success: "success",
    warning: "warning",
    secret: "secret",
} as const;
export type Color = (typeof COLORS)[keyof typeof COLORS];
