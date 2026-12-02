import { AttributesSection } from "../../components/attributes-section.tsx";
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

export default function Tab() {
    return (
        <Layout title="k-tab" path="/components/tab">
            <ComponentTitle component="tab">
                <p>A selectable header element that can be visibly marked as active or inactive.</p>
            </ComponentTitle>

            <Demo>
                <k-tab active>Overview</k-tab>
                <k-tab>Activity</k-tab>
                <k-tab>Settings</k-tab>
            </Demo>

            <ImportSection component="tab" />
            <AttributesSection
                attributes={[
                    {
                        name: "name",
                        description: <>Identifies the tab, typically within the scope of its sibling tabs</>,
                    },
                    {
                        name: "href",
                        description: "Makes the tab a link to this address",
                    },
                    {
                        name: "active",
                        description: <>Marks the tab as active, for styling and functional purposes</>,
                    },
                ]}
            />

            <SlotsSection slots={[{ description: "The tab's label" }]} />

            <PartsSection
                parts={[
                    {
                        name: "tab",
                        description: (
                            <>
                                The <k-code safe>{"<a>"}</k-code> when the tab has <k-code>[href]</k-code>, or else the{" "}
                                <k-code safe>{"<button>"}</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <UsageSection>
                <k-section label="Active-ness" link:path gap="card" flex="column">
                    <p>
                        Set <k-code>[active]</k-code> to mark a tab.
                    </p>
                    <Demo>
                        <k-tab onclick="toggleAttribute('active')">Overview</k-tab>
                        <k-tab onclick="toggleAttribute('active')" active>
                            Active
                        </k-tab>
                        <k-tab onclick="toggleAttribute('active')">Settings</k-tab>
                    </Demo>
                </k-section>

                <k-section label="Link tabs" link:path gap="card" flex="column">
                    <p>
                        A tab with <k-code>[href]</k-code> is a link.
                    </p>
                    <Demo>
                        <k-tab href="#" active>
                            Home
                        </k-tab>
                        <k-tab href="#">Docs</k-tab>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="tab" />
        </Layout>
    );
}
