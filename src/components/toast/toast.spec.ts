import { COLORS } from "../../core/colors.ts";
import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { STATUS_TEMPLATES } from "../../core/status.ts";
import { K_TOAST } from "./toast.tag.ts";

export const TOAST_SPEC = defineComponentSpec({
    tag: K_TOAST,
    description: { text: "A short notice that closes itself after a while." },
    keywords: ["notification", "alert", "snackbar", "message"],
    attributes: {
        template: attribute.enumeration({
            values: Object.keys(STATUS_TEMPLATES) as (keyof typeof STATUS_TEMPLATES)[],
            description: { text: "Sets the color, icon, and title, which can be selectively overridden" },
        }),
        color: attribute.enumeration({
            values: Object.values(COLORS),
            description: { text: "The toast's color" },
        }),
        label: attribute.text({ description: { text: "The title text" } }),
        body: attribute.text({ description: { text: "The body text" } }),
        duration: attribute.timespan({
            description: {
                text: "Delay before the toast is removed, where 0 stays forever",
                html: "Delay before the toast is removed, where <code>0</code> stays forever",
            },
            omitted: { text: "--k-toast-duration", html: "<code>--k-toast-duration</code>" },
        }),
    },
});

export type ToastTemplate = AttributeValue<typeof TOAST_SPEC, "template">;
export type ToastColor = AttributeValue<typeof TOAST_SPEC, "color">;
