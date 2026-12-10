import { url } from "../../config.ts";
import { ComponentTag } from "./component-tag.tsx";

interface ComponentEntry {
    component: string;
    /** Shown under the title of the component's page and in the component list. */
    description: JSX.Element;
    /** Words a reader might search for that the name and description don't contain. */
    keywords: string[];
}

export const COMPONENT_ENTRIES: ComponentEntry[] = [
    {
        component: "a",
        description: (
            <>
                Applies additional styling to an <k-code safe>{"<a>"}</k-code>. The <k-code safe>{"<a>"}</k-code> is
                provided by the consumer, so it may participate in light DOM interactions.
            </>
        ),
        keywords: ["link", "anchor", "hyperlink"],
    },
    {
        component: "button",
        description: <>A button with a few looks, colors, a loading spinner and form support.</>,
        keywords: ["click", "submit", "action"],
    },
    {
        component: "card",
        description: <>A bordered or filled box for a group of related content, with an optional label.</>,
        keywords: ["box", "panel", "container"],
    },
    {
        component: "context-menu",
        description: <>A menu that opens at the pointer when an element is right-clicked.</>,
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
                A modal dialog shown over the page while <k-code>[open]</k-code>. The page behind it can't be reached or
                scrolled.
            </>
        ),
        keywords: ["modal", "popup", "overlay"],
    },
    {
        component: "frame",
        description: <>A general-purpose layout container.</>,
        keywords: ["layout", "flex", "grid", "stack"],
    },
    {
        component: "icon",
        description: (
            <>
                An SVG icon shown by name. See{" "}
                <a hx-boost="true" href={url("configuration/providing-icons")}>
                    Providing icons
                </a>{" "}
                for how to wire up a library of icons.
            </>
        ),
        keywords: ["svg", "lucide", "glyph"],
    },
    {
        component: "menu",
        description: (
            <>A list of items that opens beside an element, or at the pointer, when events on that element say so.</>
        ),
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
        description: (
            <>
                A floating surface shown next to an element and drawn above everything else, so no ancestor clips it. It
                is shown while <k-code>[open]</k-code>, and the default slot provides the content.
            </>
        ),
        keywords: ["floating", "popup", "overlay"],
    },
    { component: "section", description: <>A titled block of content.</>, keywords: ["heading", "title", "block"] },
    {
        component: "skeleton-card",
        description: <>A card-shaped placeholder to show while the content of a card loads.</>,
        keywords: ["placeholder", "loading"],
    },
    { component: "spinner", description: <>A spinning indicator.</>, keywords: ["loading", "progress", "busy"] },
    {
        component: "status",
        description: <>A general-purpose status indicator, with optional pop-up message.</>,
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
        description: <>A table whose rows can be sorted and filtered, and whose cells can span columns and rows.</>,
        keywords: ["rows", "columns", "grid", "data", "sort", "filter"],
    },
    {
        component: "tabs",
        description: (
            <>
                A row of <ComponentTag component="tab" /> components.
            </>
        ),
        keywords: ["navigation", "tab bar"],
    },
    {
        component: "text-control",
        description: <>A basic text input.</>,
        keywords: ["input", "field", "form", "textbox"],
    },
    {
        component: "tooltip",
        description: (
            <>A label that shows when the mouse rests on, a touch lands on, or the keyboard focuses, its anchor.</>
        ),
        keywords: ["hint", "hover", "help"],
    },
];
