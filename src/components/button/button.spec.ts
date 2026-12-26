import { COLORS } from "../../core/colors.ts";
import { type AttributeValue, attribute } from "../../core/spec/attribute.ts";
import { defineComponentSpec } from "../../core/spec/define.ts";
import { COLOR_DESCRIPTION, VARIANT_DESCRIPTION } from "../../core/spec/descriptions.ts";
import { K_BUTTON } from "./button.tag.ts";

export const BUTTON_SPEC = defineComponentSpec({
    tag: K_BUTTON,
    description: {
        text: "A component for the user to click on, often to trigger some kind of action.",
    },
    keywords: ["click", "submit", "action"],
    attributes: {
        variant: attribute.enumeration({
            values: ["fill", "ghost", "plain", "outline", "border", "borderless"],
            omitted: "fill",
            description: VARIANT_DESCRIPTION,
        }),
        color: attribute.enumeration({
            values: Object.values(COLORS),
            omitted: "text",
            description: COLOR_DESCRIPTION,
        }),
        type: attribute.enumeration({
            values: ["button", "submit", "reset"],
            omitted: "button",
            description: { text: "What a click does to the form" },
        }),
        form: attribute.custom({
            description: { text: "The form to submit or reset" },
            values: { text: "An element id", html: "An element <code>id</code>" },
            omitted: { text: "enclosing form" },
        }),
        name: attribute.text({
            description: {
                text: "The name the button submits its [value] under when it submits the form",
                html: "The name the button submits its <code>[value]</code> under when it submits the form",
            },
        }),
        value: attribute.text({
            description: {
                text: "What the button submits under its [name]",
                html: "What the button submits under its <code>[name]</code>",
            },
        }),
        formnovalidate: attribute.boolean({ description: { text: "Submits without validating the form" } }),
        disabled: attribute.boolean({ description: { text: "Faded and not clickable" } }),
        toggleable: attribute.boolean({
            description: {
                text: "Makes the button a switch that toggles [toggled] on click",
                html: "Makes the button a switch that toggles <code>[toggled]</code> on click",
            },
        }),
        toggled: attribute.boolean({
            description: {
                text: "Whether a [toggleable] button is on",
                html: "Whether a <code>[toggleable]</code> button is on",
            },
        }),
        loading: attribute.boolean({
            description: { text: "Shows a spinner in place of the label and blocks clicks" },
        }),
        showloading: attribute.eventNames({
            description: {
                text: "Events that turn [loading] on",
                html: "Events that turn <code>[loading]</code> on",
            },
        }),
        hideloading: attribute.eventNames({
            description: {
                text: "Events that turn [loading] off",
                html: "Events that turn <code>[loading]</code> off",
            },
        }),
        loadingsource: attribute.extendedSelector({
            description: {
                text: "Elements that dispatch the [*loading] events",
                html: "Elements that dispatch the <code>[*loading]</code> events",
            },
            omitted: { text: "this button" },
        }),
        loadingdelay: attribute.timespan({
            description: {
                text: "How long a show event waits before the spinner appears",
                html: "How long a <code>show</code> event waits before the spinner appears",
            },
            omitted: { text: "--k-loading-delay", html: "<code>--k-loading-delay</code>" },
        }),
    },
});

export type ButtonVariant = AttributeValue<typeof BUTTON_SPEC, "variant">;
export type ButtonType = AttributeValue<typeof BUTTON_SPEC, "type">;
