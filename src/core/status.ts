import { COLORS } from "./colors.ts";
import { msg, t } from "./i18n/index.ts";

/** The tag name of `k-status`, which form controls look up in their own templates. */
export const K_STATUS = "k-status";

/** What a state says: the color and symbol that show it, and its name. Cards and `k-status` share them. */
export const STATUS_TEMPLATES = {
    info: { color: "text", icon: "info", label: () => t(msg("cardInfo")) },
    attention: { color: "accent", icon: "circle-exclamation-point", label: () => t(msg("cardAttention")) },
    success: { color: "success", icon: "circle-check", label: () => t(msg("cardSuccess")) },
    important: { color: "primary", icon: "square-exclamation-point", label: () => t(msg("cardImportant")) },
    warning: { color: "warning", icon: "triangle-alert", label: () => t(msg("cardWarning")) },
    danger: { color: "danger", icon: "octagon-alert", label: () => t(msg("cardDanger")) },
    secret: { color: "secret", icon: "gem", label: () => t(msg("cardSecret")) },
} as const;

/** What a `k-status` can show: one of the templates, or a spinner. */
export const STATUS_STATES = {
    info: "info",
    attention: "attention",
    important: "important",
    success: "success",
    warning: "warning",
    danger: "danger",
    secret: "secret",
    loading: "loading",
} as const;
/** The colors a `k-status` can be drawn in: the usual colors, and `warning`. */
export const STATUS_COLORS = { ...COLORS, warning: "warning" } as const;
export type StatusColor = (typeof STATUS_COLORS)[keyof typeof STATUS_COLORS];

/** A state to show, or `""` to show nothing. */
export type StatusState = (typeof STATUS_STATES)[keyof typeof STATUS_STATES] | "";

/** The slots of a `k-status`. */
export const STATUS_SLOTS = { state: "state", message: "message" } as const;

/** The slots a form control passes on to its status. */
export const CONTROL_STATUS_SLOTS = { status: "status", statusMessage: "status:message" } as const;

/** The class of the `k-status` a form control renders, which the control's styles lay out. */
export const STATUS_CLASS = "status";
