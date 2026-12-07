import {
    COMPONENT_SEARCH_EMPTY_ATTRIBUTE,
    COMPONENT_SEARCH_INPUT_ATTRIBUTE,
    COMPONENT_SEARCH_ROW_ATTRIBUTE,
} from "../../../component-search.ts";
import { url } from "../../../config.ts";
import { getComponentName } from "../../components/component-title.tsx";
import { Layout } from "../../layout.tsx";

interface ComponentEntry {
    component: string;
    description: string;
    /** Words a reader might search for that the name and description don't contain. */
    keywords: string[];
}

const COMPONENTS: ComponentEntry[] = [
    {
        component: "a",
        description: "Styles a link you provide, as plain text or as a button.",
        keywords: ["link", "anchor", "hyperlink"],
    },
    {
        component: "button",
        description: "A button with a few looks, colors, a loading spinner and form support.",
        keywords: ["click", "submit", "action"],
    },
    {
        component: "card",
        description: "A bordered or filled box for a group of related content, with an optional label.",
        keywords: ["box", "panel", "container"],
    },
    {
        component: "context-menu",
        description: "A menu that opens at the pointer when an element is right-clicked.",
        keywords: ["right-click", "popup", "menu"],
    },
    {
        component: "device",
        description: "Overrides device-specific behavior, ignoring the viewport width.",
        keywords: ["breakpoint", "responsive", "mobile", "desktop"],
    },
    {
        component: "dialog",
        description: "A modal dialog shown over the page while open.",
        keywords: ["modal", "popup", "overlay"],
    },
    {
        component: "frame",
        description: "A general-purpose layout container.",
        keywords: ["layout", "flex", "grid", "stack"],
    },
    { component: "icon", description: "An SVG icon shown by name.", keywords: ["svg", "lucide", "glyph"] },
    {
        component: "menu",
        description: "A list of items that opens beside an element, or at the pointer.",
        keywords: ["dropdown", "popup", "actions"],
    },
    {
        component: "menu-button",
        description: "A button that opens a menu beside it when clicked.",
        keywords: ["dropdown", "actions", "popup"],
    },
    {
        component: "menu-hr",
        description: "A divider between groups of items in a menu.",
        keywords: ["divider", "separator", "rule"],
    },
    {
        component: "menu-item",
        description: "One entry in a menu, which can also act as a checkable option.",
        keywords: ["option", "entry", "action"],
    },
    {
        component: "page",
        description: "An opinionated, general-purpose page layout.",
        keywords: ["layout", "sidebar", "header"],
    },
    {
        component: "popover",
        description: "A floating surface shown next to an element and drawn above everything else.",
        keywords: ["floating", "popup", "overlay"],
    },
    { component: "section", description: "A titled block of content.", keywords: ["heading", "title", "block"] },
    {
        component: "skeleton-card",
        description: "A card-shaped placeholder to show while the content of a card loads.",
        keywords: ["placeholder", "loading"],
    },
    { component: "spinner", description: "A spinning indicator.", keywords: ["loading", "progress", "busy"] },
    {
        component: "status",
        description: "A general-purpose status indicator, with optional pop-up message.",
        keywords: ["indicator", "state"],
    },
    {
        component: "tab",
        description: "A selectable header element that can be marked as active or inactive.",
        keywords: ["header", "selectable"],
    },
    {
        component: "tabbed-layout",
        description: "A bar of tabs over a panel, which shows the content slotted under the active tab.",
        keywords: ["tabs", "panel", "switch"],
    },
    { component: "tabs", description: "A row of tabs.", keywords: ["navigation", "tab bar"] },
    {
        component: "text-control",
        description: "A basic text input.",
        keywords: ["input", "field", "form", "textbox"],
    },
    {
        component: "tooltip",
        description: "A label that shows when its anchor is hovered, touched or focused.",
        keywords: ["hint", "hover", "help"],
    },
];

export default function BrowseComponents() {
    return (
        <Layout title="Browse Components" path="/about/components">
            <k-section variant="title" label="Browse Components">
                <p>Every component, searchable by name, tag, description and keywords.</p>
            </k-section>

            <k-lite-frame flex="column" gap="card">
                <k-field>
                    <k-text-control
                        type="search"
                        placeholder="Search terms"
                        {...{ [COMPONENT_SEARCH_INPUT_ATTRIBUTE]: "" }}
                    ></k-text-control>
                </k-field>
                <k-table maxwidth="full">
                    <k-thead>
                        <k-tr>
                            <k-th>Component</k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        {COMPONENTS.map(({ component, description, keywords }) => (
                            <k-tr {...{ [COMPONENT_SEARCH_ROW_ATTRIBUTE]: keywords.join(" ") }}>
                                <k-td>
                                    <k-frame flex="row-wrap" gap="line" align="center">
                                        <a hx-boost="true" href={url(`components/${component}`)}>
                                            {getComponentName(component)}
                                        </a>
                                        <k-code safe>{`<k-${component}>`}</k-code>
                                    </k-frame>
                                </k-td>
                                <k-td>{description}</k-td>
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
                <p hidden {...{ [COMPONENT_SEARCH_EMPTY_ATTRIBUTE]: "" }}>
                    No components match.
                </p>
            </k-lite-frame>
        </Layout>
    );
}
