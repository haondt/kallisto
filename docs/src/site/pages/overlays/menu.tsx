import { url } from "../../../config.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { renderMatrixCorner } from "../../helpers/render-matrix-corner.ts";
import { Layout } from "../../layout.tsx";

export default function Menu() {
    return (
        <Layout title="k-menu" path="/overlays/menu">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="menu">
                    <p>
                        A list of items that opens beside an element, or at the pointer, when events on that element say
                        so.
                    </p>
                </ComponentTitle>

                <Demo>{`
                    <k-menu toggle="click">
                        <k-button slot="anchor" variant="border">Actions</k-button>
                        <k-menu-item>Rename</k-menu-item>
                        <k-menu-item>Duplicate</k-menu-item>
                        <k-menu-hr></k-menu-hr>
                        <k-menu-item>Delete</k-menu-item>
                    </k-menu>
                `}</Demo>

                <ImportSection component="menu" />
                <AttributesSection
                    attributes={[
                        {
                            name: "open",
                            description: "Whether the menu is showing",
                        },
                        {
                            name: "placement",
                            values: ["top", "bottom", "start", "end"],
                            default: "bottom",
                            description: "Which side of the anchor the menu opens on",
                        },
                        {
                            name: "align",
                            values: ["start", "center", "end"],
                            default: "start",
                            description: "How the menu lines up with the anchor along that side",
                        },
                        {
                            name: "anchor",
                            description: (
                                <>
                                    Extended CSS selector for the element it opens beside. See{" "}
                                    <a href={url("concepts/selecting-elements")}>Selecting elements</a>
                                </>
                            ),
                        },
                        {
                            name: "noflip",
                            description:
                                "Keeps the menu on its side of the anchor when a scroll container would cover it",
                        },
                        {
                            name: "show",
                            description: "Space-separated events on the anchor that open the menu",
                        },
                        {
                            name: "hide",
                            description: "Space-separated events on the anchor that close the menu",
                        },
                        {
                            name: "toggle",
                            description:
                                "Space-separated events on the anchor that open the menu when it is closed and close it when it is open",
                        },
                        {
                            name: "atpointer",
                            description:
                                "Opens the menu at the pointer position of the event that showed it, in place of beside the anchor",
                        },
                    ]}
                />

                <SlotsSection
                    slots={[
                        { name: "anchor", description: "The element that opens the menu" },
                        { description: "The menu items, and menu hrs between them" },
                    ]}
                />

                <PartsSection parts={[{ name: "menu", description: "The menu's frame" }]} />

                <UsageSection>
                    <k-section label="Opening and closing" link:path gap="card" flex="column">
                        <p>
                            A menu does nothing to its anchor until <k-code>[show]</k-code>, <k-code>[hide]</k-code> or{" "}
                            <k-code>[toggle]</k-code> names the events that open or close it. <k-code>[toggle]</k-code>{" "}
                            with <k-code>click</k-code> suits a button. Whichever way it opened, pressing{" "}
                            <k-code>Escape</k-code> or <k-code>Tab</k-code>, choosing an item, pressing outside it or
                            scrolling closes it.
                        </p>
                        <Demo>{`
                            <k-menu show="mouseenter">
                                <k-button slot="anchor" variant="border">Hover</k-button>
                                <k-menu-item>One</k-menu-item>
                                <k-menu-item>Two</k-menu-item>
                            </k-menu>
                        `}</Demo>
                    </k-section>
                    <k-section label="At the pointer" link:path gap="card" flex="column">
                        <p>
                            With <k-code>[atpointer]</k-code>, an event that has a pointer position opens the menu
                            there, and a later event moves it. An event without one, such as a keyboard click, opens it
                            beside the anchor. For a context menu, see{" "}
                            <a href={url("overlays/context-menu")}>Context menu</a>.
                        </p>
                        <Demo>{`
                            <k-menu show="click" atpointer anchor="#menu-demo-region">
                                <k-menu-item>One</k-menu-item>
                                <k-menu-item>Two</k-menu-item>
                            </k-menu>
                            <k-frame id="menu-demo-region" border="card" radius="card" padding="card">Click anywhere here</k-frame>
                        `}</Demo>
                    </k-section>
                    <k-section label="Placement and alignment" link:path gap="card" flex="column">
                        <p>
                            Each combination of <k-code>[placement]</k-code> and <k-code>[align]</k-code> opens the menu
                            in a different spot around its anchor.
                        </p>
                        <Demo>{`
                            <k-table variant="grid:borderless" maxwidth="shrink">
                                <k-thead>
                                    <k-tr>
                                        ${renderMatrixCorner("align", "placement", 40)}
                                        <k-th><k-code>start</k-code></k-th>
                                        <k-th><k-code>center</k-code></k-th>
                                        <k-th><k-code>end</k-code></k-th>
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    ${["top", "bottom", "start", "end"]
                                        .map(
                                            (placement) => `<k-tr>
                                        <k-td><k-code>${placement}</k-code></k-td>
                                        ${["start", "center", "end"]
                                            .map(
                                                (align) => `<k-td>
                                            <k-menu toggle="click" noflip placement="${placement}" align="${align}">
                                                <k-button slot="anchor" variant="border">Open</k-button>
                                                <k-menu-item>One</k-menu-item>
                                                <k-menu-item>Two</k-menu-item>
                                            </k-menu>
                                        </k-td>`,
                                            )
                                            .join(`\n${" ".repeat(40)}`)}
                                    </k-tr>`,
                                        )
                                        .join(`\n${" ".repeat(36)}`)}
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                    <k-section label="Anchoring" link:path gap="card" flex="column">
                        <p>
                            A menu opens beside the element in its <k-code>anchor</k-code> slot, as in the demos above.
                            Set <k-code>[anchor]</k-code> to a selector that matches exactly one element to anchor it to
                            an element elsewhere, in script to the element itself, or to an extended selector that
                            searches from the menu. A selector that finds none or several elements logs a warning and is
                            ignored.
                        </p>
                        <Demo>{`
                            <k-button id="menu-demo-selector" variant="border">Selector</k-button>
                            <k-menu toggle="click" anchor="#menu-demo-selector">
                                <k-menu-item>One</k-menu-item>
                                <k-menu-item>Two</k-menu-item>
                            </k-menu>
                        `}</Demo>
                        <Demo>{`
                            <k-button variant="border">Keyword</k-button>
                            <k-menu toggle="click" anchor="previous k-button">
                                <k-menu-item>One</k-menu-item>
                                <k-menu-item>Two</k-menu-item>
                            </k-menu>
                        `}</Demo>
                        <Demo>{`
                            <k-button id="menu-demo-script" variant="border">Script</k-button>
                            <k-menu toggle="click" id="menu-demo-scripted">
                                <k-menu-item>One</k-menu-item>
                                <k-menu-item>Two</k-menu-item>
                            </k-menu>
                            <script>
                                document.getElementById("menu-demo-scripted").anchor = document.getElementById("menu-demo-script");
                            </script>
                        `}</Demo>
                    </k-section>
                    <k-section label="Choosing an item" link:path gap="card" flex="column">
                        <p>
                            Choosing an item closes the menu and fires <k-code>k:after:select</k-code> on the item,
                            which bubbles up to the menu.
                        </p>
                        <Demo>{`
                            <k-menu toggle="click" id="menu-demo-select">
                                <k-button slot="anchor" variant="border">Sort by</k-button>
                                <k-menu-item>Name</k-menu-item>
                                <k-menu-item>Date</k-menu-item>
                                <k-menu-item>Size</k-menu-item>
                            </k-menu>
                            <output id="menu-demo-output"></output>
                            <script>
                                document.getElementById("menu-demo-select").addEventListener("k:after:select", (event) => {
                                    document.getElementById("menu-demo-output").value = event.detail.item.textContent.trim();
                                });
                            </script>
                        `}</Demo>
                    </k-section>
                </UsageSection>

                <EventsSection
                    events={[
                        {
                            name: "k:before:on",
                            cancelEffect: "Keeps the menu hidden.",
                            description:
                                "Fires when an event named in show or toggle reaches the anchor while the menu is hidden, before it shows.",
                        },
                        {
                            name: "k:after:on",
                            description: "Fires after the menu has shown itself.",
                        },
                        {
                            name: "k:before:off",
                            detail: [
                                {
                                    name: "reason",
                                    description: (
                                        <>
                                            What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed
                                            it, or <k-code>null</k-code> when no reason was given
                                        </>
                                    ),
                                },
                            ],
                            cancelEffect: "Keeps the menu showing.",
                            description:
                                "Fires when an event named in hide or toggle reaches the anchor, Escape or Tab is pressed, an item is chosen, something outside is pressed or a scroll happens, before the menu hides.",
                        },
                        {
                            name: "k:after:off",
                            detail: [
                                {
                                    name: "reason",
                                    description: (
                                        <>
                                            What asked for it, such as <k-code>"scroll"</k-code> when a scroll closed
                                            it, or <k-code>null</k-code> when no reason was given
                                        </>
                                    ),
                                },
                            ],
                            description: "Fires after the menu has hidden itself.",
                        },
                    ]}
                />

                <PassiveSection
                    behaviors={[
                        {
                            active: (
                                <>
                                    An event named in <k-code>[show]</k-code> or <k-code>[toggle]</k-code> reaching the
                                    anchor of a hidden menu fires <k-code>k:before:on</k-code>, sets{" "}
                                    <k-code>[open]</k-code> and fires <k-code>k:after:on</k-code>
                                </>
                            ),
                            passive: (
                                <>
                                    Fires <k-code>k:before:on</k-code> only
                                </>
                            ),
                        },
                        {
                            active: (
                                <>
                                    An event named in <k-code>[hide]</k-code> or <k-code>[toggle]</k-code> reaching the
                                    anchor, pressing Escape or Tab, choosing an item, pressing outside or scrolling
                                    fires <k-code>k:before:off</k-code>, removes <k-code>[open]</k-code> and fires{" "}
                                    <k-code>k:after:off</k-code>
                                </>
                            ),
                            passive: (
                                <>
                                    Fires <k-code>k:before:off</k-code> only
                                </>
                            ),
                        },
                    ]}
                />

                <VariablesSection component="menu" />
            </k-frame>
        </Layout>
    );
}
