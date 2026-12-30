import { ANY_VALUE, AttributesSection, VARIANT_DESCRIPTION } from "../../components/attributes-section.tsx";
import { ComponentTag } from "../../components/component-tag.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { SHOW_HIDE } from "../../domain/popover.ts";
import { Layout } from "../../layout.tsx";

export default function MenuButton() {
    return (
        <Layout title="k-menu-button" path="/components/menu-button">
            <ComponentTitle component="menu-button" />

            <Demo>
                <k-menu-button label="Actions" variant="border">
                    <k-menu-item>Rename</k-menu-item>
                    <k-menu-item>Duplicate</k-menu-item>
                    <k-menu-hr></k-menu-hr>
                    <k-menu-item>Delete</k-menu-item>
                </k-menu-button>
            </Demo>

            <ImportSection component="menu-button" />
            <AttributesSection
                attributes={[
                    {
                        name: "label",
                        values: [ANY_VALUE],
                        description: "The button's text",
                    },
                    {
                        name: "variant",
                        values: ["fill", "ghost", "plain", "outline", "border", "borderless"],
                        default: "fill",
                        description: VARIANT_DESCRIPTION,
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
                            "warning",
                            "secret",
                        ],
                        default: "text",
                        description: "The button's color",
                    },
                    {
                        name: "disabled",
                        description: "Prevents interaction with the button",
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
                            "Prevent the menu from flipping when it would otherwise be covered by the edge of it's container",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        name: "label",
                        description: (
                            <>
                                The button's label, overrides the <k-code>[label]</k-code> attribute
                            </>
                        ),
                    },
                    {
                        description: (
                            <>
                                The contents of the menu, typically <ComponentTag component="menu-item" />, but can be
                                anything
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Label in a slot" link:path gap="card" flex="column">
                    <p>
                        Use the <k-code>label</k-code> slot for rich content.
                    </p>
                    <Demo>
                        <k-menu-button variant="borderless">
                            <span slot="label">
                                Options <k-icon name="chevron-down" />
                            </span>
                            <k-menu-item>Name</k-menu-item>
                            <k-menu-item>Date</k-menu-item>
                        </k-menu-button>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[{ family: "on-off", subject: "menu", wording: SHOW_HIDE }]}>
                <p>
                    Note: setting <k-code>[open]</k-code> opens or closes the menu without firing{" "}
                    <k-code>k:before:*</k-code> or <k-code>k:after:*</k-code> events.
                </p>
            </EventsSection>

            <PassiveSection
                behaviors={[
                    {
                        input: (
                            <>
                                A <k-code>k:trigger:*</k-code> event sent to the button, clicking the button, pressing
                                Escape or Tab, choosing an item, pressing outside or scrolling
                            </>
                        ),
                        active: (
                            <>
                                Fires <k-code>k:before:*</k-code>, opens or closes the menu and fires{" "}
                                <k-code>k:after:*</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:*</k-code> only
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="menu-button" />
        </Layout>
    );
}
