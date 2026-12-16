// The data of a documentation page for a button component: a page shell with a sidebar, then tables, code blocks and
// matrices of buttons. Each contender renders it the way its framework would, so only the sizes are shared.

export const BUTTON_VARIANTS = ["fill", "ghost", "plain", "outline", "border", "borderless"] as const;
export const BUTTON_COLORS = [
    "text-strong",
    "text",
    "text-weak",
    "primary",
    "accent",
    "danger",
    "success",
    "secret",
] as const;
export const MATRIX_STATES = ["default", "disabled", "loading"] as const;
export type MatrixState = (typeof MATRIX_STATES)[number];
export const DOCS_BUTTON_ITEM_COUNT = MATRIX_STATES.length * BUTTON_VARIANTS.length * BUTTON_COLORS.length;

export interface ApiRow {
    name: string;
    values: string;
    defaultValue: string;
    description: string;
}

export const PAGE_TITLE = "Button";
export const PAGE_DESCRIPTION = "A button with a few looks, colors, a loading spinner and form support.";

export const ATTRIBUTE_ROWS: ApiRow[] = [
    { name: "variant", values: BUTTON_VARIANTS.join(", "), defaultValue: "fill", description: "The look" },
    { name: "color", values: BUTTON_COLORS.join(", "), defaultValue: "text", description: "The color of the look" },
    { name: "type", values: "button, submit, reset", defaultValue: "button", description: "What a click does to a form" },
    { name: "form", values: "", defaultValue: "enclosing form", description: "The id of the form to act on" },
    { name: "name", values: "", defaultValue: "", description: "The name the value is submitted under" },
    { name: "value", values: "", defaultValue: "", description: "The value submitted with the form" },
    { name: "disabled", values: "", defaultValue: "", description: "Stops the button from being used" },
    { name: "loading", values: "", defaultValue: "", description: "Shows a spinner and stops clicks" },
    { name: "href", values: "", defaultValue: "", description: "Renders a link instead of a button" },
    { name: "target", values: "_self, _blank", defaultValue: "_self", description: "Where a link opens" },
];
export const SLOT_ROWS = [
    { name: "(default)", description: "The label" },
    { name: "start", description: "Before the label, in place of an icon" },
    { name: "end", description: "After the label" },
];
export const PART_ROWS = [
    { name: "button", description: "The native button or link" },
    { name: "spinner", description: "The loading spinner" },
    { name: "label", description: "The box around the label" },
];
export const EVENT_ROWS = [
    "k:before:click",
    "k:after:click",
    "k:before:submit",
    "k:after:submit",
    "k:before:reset",
    "k:after:reset",
    "k:before:loading",
    "k:after:loading",
].map((name) => ({
    name,
    detail: "source",
    cancelEffect: name.includes("before") ? "Stops the change" : "",
    description: `Fires ${name.includes("before") ? "before" : "after"} the button ${name.split(":")[2]}s`,
}));
export const PASSIVE_ROWS = [
    { behavior: "Click", active: "Submits or resets the form", passive: "Fires the events and nothing else" },
    { behavior: "Loading", active: "Shows a spinner and ignores clicks", passive: "Reports the change only" },
];
export const VARIABLE_ROWS = [
    "height",
    "padding-x",
    "border-width",
    "border-radius",
    "font-size",
    "font-weight",
    "gap",
    "hover-delta",
    "active-delta",
    "disabled-opacity",
    "spinner-size",
    "spinner-duration",
    "focus-width",
    "focus-offset",
    "icon-size",
    "min-width",
    "transition-duration",
    "transition-timing",
    "line-height",
    "letter-spacing",
].map((name) => ({ name: `--k-button-${name}`, defaultValue: "inherit", description: `The ${name.replaceAll("-", " ")}` }));

export const SIDEBAR_GROUPS = [
    "Getting started",
    "Concepts",
    "Configuration",
    "Styling",
    "Forms",
    "Layout",
    "Navigation",
    "Overlays",
    "Proxies",
    "Components",
    "Composition",
    "Demos",
    "Helpers",
    "Htmx",
    "About",
    "Reference",
].map((label, index) => ({
    label,
    items: Array.from({ length: index % 3 === 0 ? 3 : 2 }, (_, item) => `${label} ${item + 1}`),
}));

export const CODE_SAMPLES = [
    `<k-button color="primary">Save</k-button>`,
    `import "kallisto/button";`,
    `<k-button variant="border" color="accent">Button</k-button>`,
    `<k-button disabled>Button</k-button>`,
    `<k-button loading>Button</k-button>`,
    `<form id="demo">\n    <k-button type="submit">Send</k-button>\n    <k-button type="reset">Clear</k-button>\n</form>`,
    `button.addEventListener("k:before:click", (event) => event.preventDefault());`,
    `<k-button data-k-passive>Button</k-button>`,
    `k-button {\n    --k-button-height: 3rem;\n}`,
];

export const MATRIX_DESCRIPTIONS: Record<MatrixState, string> = {
    default: "Every look in every color.",
    disabled: "A disabled button keeps its look and ignores input.",
    loading: "A loading button shows a spinner and ignores clicks.",
};
