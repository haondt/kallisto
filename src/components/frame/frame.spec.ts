import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { TEMPLATE_DESCRIPTION } from "../../core/spec/descriptions.ts";
import { K_FRAME, K_LITE_FRAME } from "./frame.tag.ts";

const SPACINGS = ["none", "line", "control", "card", "panel", "article", "s", "m", "l", "xl", "2xl"] as const;

export const FRAME_SPEC = defineComponentSpec({
    tag: K_FRAME,
    description: { text: "A general-purpose layout container." },
    keywords: ["layout", "flex", "grid", "stack"],
    attributes: {
        template: attribute.enumeration({
            values: ["panel", "card", "button-container", "chip-container"],
            description: TEMPLATE_DESCRIPTION,
        }),
        flex: attribute.enumeration({
            values: ["column", "row", "column-wrap", "row-wrap", "responsive"],
            description: { text: "Lays the content out as a flex container" },
        }),
        grid: attribute.enumeration({
            values: [
                "2",
                "2-collapsible",
                "fill-2",
                "fill-2-collapsible",
                "3",
                "3-collapsible",
                "fill-3",
                "fill-3-collapsible",
                "4",
                "4-collapsible",
                "fill-4",
                "fill-4-collapsible",
            ],
            description: { text: "Lays the content out as a grid" },
        }),
        justify: attribute.enumeration({
            values: ["start", "end", "center", "space-between", "space-around"],
            description: { text: "How the children are distributed along the main axis" },
        }),
        align: attribute.enumeration({
            values: ["start", "end", "center", "stretch"],
            description: { text: "How the children are aligned on the cross axis" },
        }),
        gap: attribute.enumeration({
            values: SPACINGS,
            description: { text: "The spacing between the children" },
        }),
        padding: attribute.enumeration({
            values: SPACINGS,
            description: { text: "The spacing between the border and the children" },
        }),
        spacing: attribute.enumeration({
            values: SPACINGS,
            description: { text: "Sets both gap and padding" },
        }),
        border: attribute.enumeration({
            values: ["none", "control", "card", "panel"],
            description: { text: "Styling templates for the frame's border" },
        }),
        radius: attribute.enumeration({
            values: ["none", "default", "card", "panel"],
            description: { text: "The border radius" },
        }),
        clickable: attribute.boolean({ description: { text: "Adds styling to indicate the frame is clickable" } }),
    },
});

export const FRAME_LITE_SPEC = defineComponentSpec({
    tag: K_LITE_FRAME,
    description: {
        text: "The CSS-only version of <k-frame>.",
        html: "The CSS-only version of <code>&lt;k-frame&gt;</code>.",
    },
    keywords: [],
    attributes: FRAME_SPEC.attributes,
});

export type FrameTemplate = AttributeValue<typeof FRAME_SPEC, "template">;
export type FrameFlex = AttributeValue<typeof FRAME_SPEC, "flex">;
export type FrameGrid = AttributeValue<typeof FRAME_SPEC, "grid">;
export type FrameJustify = AttributeValue<typeof FRAME_SPEC, "justify">;
export type FrameAlign = AttributeValue<typeof FRAME_SPEC, "align">;
export type FrameSpacing = AttributeValue<typeof FRAME_SPEC, "gap">;
export type FrameBorder = AttributeValue<typeof FRAME_SPEC, "border">;
export type FrameRadius = AttributeValue<typeof FRAME_SPEC, "radius">;
