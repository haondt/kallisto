import type { Children } from "@kitajs/html";
import { COMPONENT_SPECS } from "kallisto/spec";
import { url } from "../../config.ts";
import { LITE_SECTION_ID } from "./lite-section.tsx";
import { renderRichText } from "./render-rich-text.ts";

interface ComponentEntry {
    component: string;
    /** Shown under the title of the component's page and in the component list. */
    description: Children;
    /** Words a reader might search for that the name and description don't contain. */
    keywords: string[];
}

const HAND_WRITTEN_ENTRIES: ComponentEntry[] = [
    {
        component: "a",
        description: (
            <>
                Applies additional styling to a slotted <k-code safe>{"<a>"}</k-code>.
            </>
        ),
        keywords: ["link", "anchor", "hyperlink"],
    },
    {
        component: "card",
        description: <>A bordered or filled box for a group of related content, with an optional label.</>,
        keywords: ["box", "panel", "container"],
    },
    {
        component: "code-block",
        description: <>A syntax-highlighted block of code, or other preformatted text.</>,
        keywords: ["pre", "snippet", "syntax", "highlight"],
    },
    {
        component: "context-menu",
        description: <>A panel that opens at the pointer when an element is right-clicked.</>,
        keywords: ["right-click", "popup", "menu"],
    },
    {
        component: "device",
        description: (
            <>
                Override device-specific behavior, ignoring the viewport width. See{" "}
                <a hx-boost="true" href={url("styling/breakpoints")}>
                    Breakpoints
                </a>
                .
            </>
        ),
        keywords: ["breakpoint", "responsive", "mobile", "desktop"],
    },
    {
        component: "dialog",
        description: (
            <>
                A modal panel shown over the page while <k-code>[open]</k-code>. The page behind it can't be reached or
                scrolled.
            </>
        ),
        keywords: ["modal", "popup", "overlay"],
    },
    {
        component: "icon",
        description: <>An SVG icon.</>,
        keywords: ["svg", "lucide", "glyph"],
    },
    {
        component: "menu",
        description: <>A list of items that opens beside an element, or at the pointer.</>,
        keywords: ["dropdown", "popup", "actions"],
    },
    {
        component: "menu-button",
        description: <>A button that opens a menu beside it when clicked.</>,
        keywords: ["dropdown", "actions", "popup"],
    },
    {
        component: "menu-hr",
        description: <>A divider between groups of items in a menu.</>,
        keywords: ["divider", "separator", "rule"],
    },
    {
        component: "menu-item",
        description: <>One entry in a menu, which can also act as a checkable option.</>,
        keywords: ["option", "entry", "action"],
    },
    {
        component: "page",
        description: <>An opinionated, general-purpose page layout.</>,
        keywords: ["layout", "sidebar", "header"],
    },
    {
        component: "popover",
        description: <>A floating surface shown next to an element and drawn above everything else.</>,
        keywords: ["floating", "popup", "overlay"],
    },
    { component: "section", description: <>A titled block of content.</>, keywords: ["heading", "title", "block"] },
    {
        component: "skeleton-card",
        description: <>A card-shaped indicator to communicate missing or empty content.</>,
        keywords: ["placeholder", "loading"],
    },
    { component: "spinner", description: <>A spinning indicator.</>, keywords: ["loading", "progress", "busy"] },
    {
        component: "status",
        description: <>A general-purpose indicator meant to reflect the condition or progression of something else.</>,
        keywords: ["indicator", "state"],
    },
    {
        component: "tab",
        description: <>A selectable header element that can be visibly marked as active or inactive.</>,
        keywords: ["header", "selectable"],
    },
    {
        component: "tabbed-layout",
        description: <>A bar of tabs over a panel, which shows the content slotted under the active tab.</>,
        keywords: ["tabs", "panel", "switch"],
    },
    {
        component: "table",
        description: <>A grid of header and body cells, whose rows can be sorted and filtered.</>,
        keywords: ["rows", "columns", "grid", "data", "sort", "filter"],
    },
    {
        component: "tabs",
        description: <>A row of tab components.</>,
        keywords: ["navigation", "tab bar"],
    },
    {
        component: "text-control",
        description: <>An input component for text, emails, phone numbers and other text-based data.</>,
        keywords: ["input", "field", "form", "textbox"],
    },
    {
        component: "tooltip",
        description: <>A label that shows when the pointer rests on it.</>,
        keywords: ["hint", "hover", "help"],
    },
];

const SPEC_ENTRIES: ComponentEntry[] = Object.entries(COMPONENT_SPECS).map(([component, spec]) => ({
    component,
    description: renderRichText(spec.description),
    keywords: [...spec.keywords],
}));

export const COMPONENT_ENTRIES: ComponentEntry[] = [...HAND_WRITTEN_ENTRIES, ...SPEC_ENTRIES].sort((a, b) =>
    a.component.localeCompare(b.component),
);

const LITE_PREFIX = "lite-";

/** The page of a component, or the section of the component's page that documents it when it is a lite component. */
export function getComponentPath(component: string) {
    if (!component.startsWith(LITE_PREFIX)) return `components/${component}`;
    return `components/${component.slice(LITE_PREFIX.length)}#${LITE_SECTION_ID}`;
}
