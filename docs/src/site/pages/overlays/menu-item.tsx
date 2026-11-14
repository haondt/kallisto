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

export default function MenuItem() {
    return (
        <Layout title="k-menu-item" path="/overlays/menu-item">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="menu-item">
                    <p>One entry in a menu, which can also act as a checkable option.</p>
                </ComponentTitle>

                <Demo>{`
                    <k-menu toggle="click">
                        <k-button slot="anchor" variant="border">View</k-button>
                        <k-menu-item>Refresh</k-menu-item>
                        <k-menu-item toggleable active>Show hidden files</k-menu-item>
                    </k-menu>
                `}</Demo>

                <ImportSection component="menu-item" />
                <AttributesSection
                    attributes={[
                        {
                            name: "toggleable",
                            description: (
                                <>
                                    Choosing the item toggles <k-code>[active]</k-code>
                                </>
                            ),
                        },
                        {
                            name: "active",
                            description: (
                                <>
                                    Whether a <k-code>[toggleable]</k-code> item is on, shown by a check
                                </>
                            ),
                        },
                    ]}
                />

                <SlotsSection slots={[{ description: "The label" }]} />

                <PartsSection parts={[]} />

                <UsageSection>
                    <k-section label="Toggleable items" link:path gap="card" flex="column">
                        <p>
                            A <k-code>[toggleable]</k-code> item shows a check while it is <k-code>[active]</k-code>,
                            and choosing it flips that.
                        </p>
                        <Demo>{`
                            <k-menu toggle="click">
                                <k-button slot="anchor" variant="border">Columns</k-button>
                                <k-menu-item toggleable active>Name</k-menu-item>
                                <k-menu-item toggleable active>Date</k-menu-item>
                                <k-menu-item toggleable>Size</k-menu-item>
                            </k-menu>
                        `}</Demo>
                    </k-section>
                    <k-section label="Select events" link:path gap="card" flex="column">
                        <p>
                            Choosing an item fires <k-code>k:before:select</k-code>, which can be cancelled to leave the
                            item and the menu as they are, then <k-code>k:after:select</k-code>.
                        </p>
                        <Demo>{`
                            <k-menu toggle="click">
                                <k-button slot="anchor" variant="border">Account</k-button>
                                <k-menu-item>Profile</k-menu-item>
                                <k-menu-item id="menu-item-demo-locked">Sign out (cancelled)</k-menu-item>
                            </k-menu>
                            <script>
                                document.getElementById("menu-item-demo-locked").addEventListener("k:before:select", (event) => {
                                    event.preventDefault();
                                });
                            </script>
                        `}</Demo>
                    </k-section>
                </UsageSection>

                <EventsSection
                    events={[
                        {
                            name: "k:before:select",
                            detail: [
                                {
                                    name: "item",
                                    description: (
                                        <>
                                            the <k-code safe>{"<k-menu-item>"}</k-code> that was picked
                                        </>
                                    ),
                                },
                                {
                                    name: "desiredState",
                                    description: (
                                        <>
                                            <k-code>"active"</k-code> or <k-code>"inactive"</k-code>, the state the item
                                            is about to have
                                        </>
                                    ),
                                },
                            ],
                            cancelEffect: "Keeps the item in its current state.",
                            description: "Fires when the user picks the item, before its state changes.",
                        },
                        {
                            name: "k:after:select",
                            detail: [
                                {
                                    name: "item",
                                    description: (
                                        <>
                                            the <k-code safe>{"<k-menu-item>"}</k-code> that was picked
                                        </>
                                    ),
                                },
                                {
                                    name: "state",
                                    description: (
                                        <>
                                            <k-code>"active"</k-code> or <k-code>"inactive"</k-code>, the state the item
                                            now has
                                        </>
                                    ),
                                },
                            ],
                            description: "Fires after the item's state has changed.",
                        },
                    ]}
                />

                <PassiveSection
                    behaviors={[
                        {
                            active: (
                                <>
                                    Choosing the item fires <k-code>k:before:select</k-code>, toggles{" "}
                                    <k-code>[active]</k-code>, fires <k-code>k:after:select</k-code> and closes the menu
                                </>
                            ),
                            passive: (
                                <>
                                    Choosing the item fires <k-code>k:before:select</k-code> only
                                </>
                            ),
                        },
                    ]}
                />

                <VariablesSection component="menu-item" />
            </k-frame>
        </Layout>
    );
}
