import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { K_TOASTS } from "./toasts.tag.ts";

export const TOASTS_PLACEMENTS = {
    topStart: "top-start",
    top: "top",
    topEnd: "top-end",
    bottomStart: "bottom-start",
    bottom: "bottom",
    bottomEnd: "bottom-end",
} as const;

export const TOASTS_SPEC = defineComponentSpec({
    tag: K_TOASTS,
    description: { text: "A stack of toasts." },
    keywords: ["notification", "alert", "snackbar", "container"],
    attributes: {
        placement: attribute.enumeration({
            values: Object.values(TOASTS_PLACEMENTS),
            omitted: TOASTS_PLACEMENTS.topEnd,
            description: { text: "Where on the screen the stack is" },
        }),
        max: attribute.nonNegativeInteger({
            omitted: { text: "5" },
            description: {
                text: "Max toasts shown before the oldest is removed (0 = unlimited)",
                html: "The most toasts shown before the oldest is removed (<code>0</code> = unlimited)",
            },
        }),
    },
});

export type ToastsPlacement = AttributeValue<typeof TOASTS_SPEC, "placement">;
