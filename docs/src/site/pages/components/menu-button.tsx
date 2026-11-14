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
import { Layout } from "../../layout.tsx";

export default function MenuButton() {
    return (
        <Layout title="k-menu-button" path="/components/menu-button">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="menu-button">
                    <p>A button that opens a menu beside it when clicked.</p>
                </ComponentTitle>

                <Demo>{`
                    <k-menu-button label="Actions" variant="border">
                        <k-menu-item>Rename</k-menu-item>
                        <k-menu-item>Duplicate</k-menu-item>
                        <k-menu-hr></k-menu-hr>
                        <k-menu-item>Delete</k-menu-item>
                    </k-menu-button>
                `}</Demo>

                <ImportSection component="menu-button" />
                <AttributesSection
                    attributes={[
                        {
                            name: "label",
                            description: (
                                <>
                                    The button's text, or put it in the <k-code>label</k-code> slot
                                </>
                            ),
                        },
                        {
                            name: "variant",
                            values: ["fill", "ghost", "plain", "outline", "border", "borderless"],
                            default: "fill",
                            description: "The button's look",
                        },
                        {
                            name: "color",
                            values: [
                                "text-strong",
                                "text",
                                "text-weak",
                                "primary",
                                "accent",
                                "danger",
                                "success",
                                "secret",
                            ],
                            default: "text",
                            description: "The color the button's look is drawn in",
                        },
                        {
                            name: "disabled",
                            description: "Faded and not clickable",
                        },
                        {
                            name: "loading",
                            description: "Shows a spinner in place of the label and blocks clicks",
                        },
                        {
                            name: "open",
                            description: "Whether the menu is showing",
                        },
                        {
                            name: "placement",
                            values: ["top", "bottom", "start", "end"],
                            default: "bottom",
                            description: "Which side of the button the menu opens on",
                        },
                        {
                            name: "align",
                            values: ["start", "center", "end"],
                            default: "start",
                            description: "How the menu lines up with the button along that side",
                        },
                        {
                            name: "noflip",
                            description:
                                "Keeps the menu on its side of the button when a scroll container would cover it",
                        },
                    ]}
                />

                <SlotsSection
                    slots={[
                        {
                            name: "label",
                            description: (
                                <>
                                    The button's label, in place of <k-code>[label]</k-code>
                                </>
                            ),
                        },
                        { description: "The menu items, and menu hrs between them" },
                    ]}
                />

                <PartsSection parts={[]} />

                <UsageSection>
                    <k-section label="Label in a slot" link:path gap="card" flex="column">
                        <p>
                            Put the label in the <k-code>label</k-code> slot to give it markup.
                        </p>
                        <Demo>{`
                            <k-menu-button variant="border">
                                <span slot="label">Sort by <strong class="fg-accent">Name</strong></span>
                                <k-menu-item>Name</k-menu-item>
                                <k-menu-item>Date</k-menu-item>
                            </k-menu-button>
                        `}</Demo>
                    </k-section>
                </UsageSection>

                <EventsSection
                    events={[
                        {
                            name: "k:before:on",
                            cancelEffect: "Keeps the menu hidden.",
                            description: "Fires when the button is clicked while the menu is hidden, before it shows.",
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
                                "Fires when the button is clicked, Escape or Tab is pressed, an item is chosen, something outside is pressed or a scroll happens, before the menu hides.",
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
                                    Clicking the button while the menu is hidden fires <k-code>k:before:on</k-code>,
                                    sets <k-code>[open]</k-code> and fires <k-code>k:after:on</k-code>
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
                                    Clicking the button, pressing Escape or Tab, choosing an item, pressing outside or
                                    scrolling fires <k-code>k:before:off</k-code>, removes <k-code>[open]</k-code> and
                                    fires <k-code>k:after:off</k-code>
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

                <VariablesSection component="menu-button" />
            </k-frame>
        </Layout>
    );
}
