import { TABS_JUSTIFIES } from "kallisto";
import { AttributesSection } from "../../components/attributes-section.tsx";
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
import { Layout } from "../../layout.tsx";

export default function Tabs() {
    return (
        <Layout title="k-tabs" path="/components/tabs">
            <ComponentTitle component="tabs">
                <p>
                    A row of <ComponentTag component="tab" /> components.
                </p>
            </ComponentTitle>

            <Demo block>
                <k-tabs>
                    <k-tab active>Overview</k-tab>
                    <k-tab>Activity</k-tab>
                    <k-tab>Settings</k-tab>
                </k-tabs>
            </Demo>

            <ImportSection component="tabs" />
            <AttributesSection
                attributes={[
                    {
                        name: "multi",
                        description: "Lets any number of tabs be active",
                    },
                    {
                        name: "wrap",
                        values: ["wrap", "nowrap"],
                        default: "nowrap",
                        description: "Whether to overflow tabs to a new line or scroll the row",
                    },
                    {
                        name: "justify",
                        values: ["start", "center", "end", "stretch"],
                        default: "start",
                        description: "Where the tabs sit in the row",
                    },
                    {
                        name: "sticky",
                        description: "Keeps the row at the top of its scroll container",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    { description: "The center group of tabs" },
                    { name: "start", description: "The group of tabs before the center group" },
                    { name: "end", description: "The group of tabs after the center group" },
                ]}
            />

            <PartsSection parts={[{ name: "tabs", description: "The row of tabs" }]} />

            <UsageSection>
                <k-section label="Tabs" link:path gap="card" flex="column">
                    <p>
                        <k-code>[active]</k-code> marks the active tab, and clicking on an inactive tab deactivates all
                        others.
                    </p>
                    <Demo block>
                        <k-tabs>
                            <k-tab name="home" active>
                                Home
                            </k-tab>
                            <k-tab name="docs">Docs</k-tab>
                        </k-tabs>
                    </Demo>
                </k-section>

                <k-section label="Multi tabs" link:path gap="card" flex="column">
                    <p>
                        With <k-code>[multi]</k-code>, clicking a tab toggles its <k-code>[active]</k-code>, and leaves
                        other tabs alone.
                    </p>
                    <Demo block>
                        <k-tabs multi>
                            <k-tab active>Errors</k-tab>
                            <k-tab active>Warnings</k-tab>
                            <k-tab>Info</k-tab>
                        </k-tabs>
                    </Demo>
                </k-section>

                <k-section label="Justify" link:path gap="card" flex="column">
                    <p>
                        <k-code>[justify]</k-code> sets how the center tabs are justified.
                    </p>
                    <Demo block>
                        <k-lite-frame grid="2" gap="card">
                            {TABS_JUSTIFIES.map((j) => (
                                <>
                                    <k-lite-frame flex="row" align="center">
                                        <k-code>{j}</k-code>
                                    </k-lite-frame>
                                    <k-tabs justify={j}>
                                        <k-tab slot="start" active>
                                            One
                                        </k-tab>
                                        <k-tab slot="start">Two</k-tab>
                                        <k-tab>Three</k-tab>
                                        <k-tab>Four</k-tab>
                                        <k-tab slot="end">Five</k-tab>
                                        <k-tab slot="end">Six</k-tab>
                                    </k-tabs>
                                </>
                            ))}
                        </k-lite-frame>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        family: "select",
                        subject: <ComponentTag component="tab" />,
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        input: (
                            <>
                                A tab is chosen, or a <k-code>k:trigger:select</k-code> event is sent
                            </>
                        ),
                        active: (
                            <>
                                Fires <k-code>k:before:select</k-code>, changes which tabs are active and fires{" "}
                                <k-code>k:after:select</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:select</k-code> only
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="tabs" />
        </Layout>
    );
}
