import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTag } from "../../components/component-tag.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { LayoutDemoCard } from "../../components/layout-demo-card.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

export default function Page() {
    return (
        <Layout title="k-page" path="/layout/page">
            <ComponentTitle component="page">
                <p>An opinionated, general-purpose page layout.</p>
            </ComponentTitle>

            <Demo block>
                <k-device value="desktop">
                    <k-page>
                        <LayoutDemoCard padding="b" slot="header">
                            Header
                        </LayoutDemoCard>
                        <LayoutDemoCard padding="rt" slot="sidebar">
                            Sidebar
                        </LayoutDemoCard>
                        <LayoutDemoCard padding="t">
                            <div style="height:20rem;" class="flex flex-column justify-content-center">
                                <p>Main area</p>
                            </div>
                        </LayoutDemoCard>
                        <LayoutDemoCard padding="t" slot="footer">
                            Footer
                        </LayoutDemoCard>
                    </k-page>
                </k-device>
            </Demo>

            <ImportSection component="page" />
            <AttributesSection
                attributes={[
                    {
                        name: "sidebaropen",
                        description: "Shows/hides the sidebar on mobile",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    { name: "banner", description: "A full-width strip above everything" },
                    { name: "header", description: "The top bar, with a bottom border" },
                    { name: "subheader", description: "A full-width strip under the header" },
                    {
                        name: "sidebar",
                        description: (
                            <>
                                The left column, typically a navigation menu such as{" "}
                                <ComponentTag component="sidebar" />
                            </>
                        ),
                    },
                    { name: "main-header", description: "Above the main area" },
                    {
                        description: <>The main content area.</>,
                    },
                    { name: "main-footer", description: "Below the main area" },
                    { name: "footer", description: "A full-width strip at the bottom" },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "banner", description: "The banner strip" },
                    { name: "header", description: "The top bar" },
                    { name: "subheader", description: "The strip under the header" },
                    { name: "main-header", description: "The region above the main area" },
                    { name: "main", description: "The main area" },
                    { name: "main-footer", description: "The region below the main area" },
                    { name: "footer", description: "The strip at the bottom" },
                    { name: "scrim", description: "The overlay behind the sidebar drawer" },
                ]}
            />

            <UsageSection>
                <k-section label="Regions" link:path flex="column" gap="card">
                    <p>Every region but the main area is hidden when not slotted.</p>
                    <Demo block>
                        <k-device value="desktop">
                            <k-page>
                                <LayoutDemoCard padding="b" slot="banner">
                                    Banner
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="b" slot="header">
                                    Header
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="y" slot="subheader">
                                    Subheader
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="r" slot="sidebar">
                                    Sidebar
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="b" slot="main-header">
                                    Main header
                                </LayoutDemoCard>
                                <LayoutDemoCard>
                                    <div style="height:10rem;" class="flex flex-column justify-content-center">
                                        <p>Main area</p>
                                    </div>
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="t" slot="main-footer">
                                    Main footer
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="t" slot="footer">
                                    Footer
                                </LayoutDemoCard>
                            </k-page>
                        </k-device>
                    </Demo>
                </k-section>

                <k-section label="Sidebar drawer" link:path flex="column" gap="card">
                    <p>
                        On mobile, a slotted sidebar becomes a drawer, opened by a menu button at the end of the header.
                        It closes on Escape, on a click on the scrim, and on a <k-code>k:page:closesidebar</k-code> event.
                    </p>
                    <Demo block>
                        <k-device value="mobile">
                            <k-page>
                                <LayoutDemoCard padding="b" slot="header">
                                    Header
                                </LayoutDemoCard>
                                <LayoutDemoCard slot="sidebar" padding="l">
                                    <div style="width:10rem;" class="flex flex-row justify-content-center">
                                        <p>Sidebar</p>
                                    </div>
                                </LayoutDemoCard>
                                <LayoutDemoCard padding="t">
                                    <div style="height:20rem;" class="flex flex-column justify-content-center">
                                        <p>Main area</p>
                                    </div>
                                </LayoutDemoCard>
                            </k-page>
                        </k-device>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:page:closesidebar",
                        description: (
                            <>
                                Closes the sidebar drawer
                            </>
                        ),
                    },
                ]}
            />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="page" />
        </Layout>
    );
}
