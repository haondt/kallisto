import { WRAPS } from "../../core/layout.ts";
import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { FRAME_SPEC } from "../frame/frame.spec.ts";
import { K_BUTTONS } from "./buttons.tag.ts";

export const BUTTONS_SPEC = defineComponentSpec({
    tag: K_BUTTONS,
    description: { text: "A container for buttons." },
    keywords: ["button group", "toolbar", "actions"],
    attributes: {
        justify: attribute.enumeration({
            values: FRAME_SPEC.attributes.justify.values,
            omitted: "end",
            description: { text: "Where the buttons sit along the row" },
        }),
        wrap: attribute.enumeration({
            values: Object.values(WRAPS),
            omitted: WRAPS.wrap,
            description: { text: "Whether the buttons can wrap onto more lines" },
        }),
    },
});

export type ButtonsJustify = AttributeValue<typeof BUTTONS_SPEC, "justify">;
