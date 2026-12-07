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

export default function TabbedLayout() {
    return (
        <Layout title="k-tabbed-layout" path="/components/tabbed-layout">
            <ComponentTitle component="tabbed-layout">
                <p>A bar of tabs over a panel, which shows the content slotted under the active tab.</p>
            </ComponentTitle>

            <Demo block>
                <k-tabbed-layout>
                    <k-tab name="overview" active>
                        Overview
                    </k-tab>
                    <k-tab name="activity">Activity</k-tab>
                    <p slot="overview">A summary of the project.</p>
                    <p slot="activity">Everything that happened recently.</p>
                </k-tabbed-layout>
            </Demo>

            <ImportSection component="tabbed-layout" />
            <AttributesSection
                attributes={[
                    {
                        name: "justify",
                        values: ["start", "center", "end", "stretch"],
                        default: "start",
                        description: "Where the tabs sit in the row",
                    },
                    {
                        name: "wrap",
                        values: ["wrap", "nowrap"],
                        default: "nowrap",
                        description: "Whether to overflow tabs to a new line or scroll the row",
                    },
                    {
                        name: "sticky",
                        description: "Keeps the row at the top of its scroll container",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The <ComponentTag component="tab" /> components
                            </>
                        ),
                    },
                    {
                        name: "start",
                        description: (
                            <>
                                <ComponentTag component="tab" /> components placed before the default slot
                            </>
                        ),
                    },
                    {
                        name: "end",
                        description: (
                            <>
                                <ComponentTag component="tab" /> components placed at the end of the bar
                            </>
                        ),
                    },
                    {
                        name: "{name}",
                        description: (
                            <>
                                The content shown while the <ComponentTag component="tab" /> with that{" "}
                                <k-code>[name]</k-code> is active
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "tabs", description: "The bar of tabs" },
                    { name: "panel", description: "The container of an active tab's content" },
                ]}
            />

            <UsageSection>
                <k-section label="Panels" link:path gap="card" flex="column">
                    <p>
                        Content is matched to a tab by giving the <k-code>[slot]</k-code> of the content the same name
                        as the corresponding tabs <k-code>[name]</k-code> attribute.
                    </p>
                    <Demo block>
                        <k-tabbed-layout>
                            <k-tab name="first">First</k-tab>
                            <k-tab name="second" active>
                                Second
                            </k-tab>
                            <p slot="first">The first panel.</p>
                            <p slot="second">The second panel.</p>
                        </k-tabbed-layout>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        family: "select",
                        subject: "tab",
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
                                Fires <k-code>k:before:select</k-code>, changes which tabs are active, shows their
                                panels and fires <k-code>k:after:select</k-code>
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

            <VariablesSection component="tabbed-layout" />
        </Layout>
    );
}
