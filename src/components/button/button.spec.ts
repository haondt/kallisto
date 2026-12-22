import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { K_BUTTON } from "./tag.ts";

export const BUTTON_SPEC = defineComponentSpec({
    tag: K_BUTTON,
    attributes: {
        variant: attribute.enumeration({
            values: ["fill", "ghost", "plain", "outline", "border", "borderless"],
            omitted: "fill",
            description: "The visual style",
        }),
        form: attribute.text({ description: "The form to submit or reset" }),
    },
});

export type ButtonVariant = AttributeValue<typeof BUTTON_SPEC, "variant">;
