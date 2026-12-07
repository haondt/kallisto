import type { PropsWithChildren } from "@kitajs/html";
import { url } from "../../../config.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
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

function PageDemoBox({ height, children }: PropsWithChildren<{ height: string }>) {
    return (
        <div class="pos-relative overflow-auto" style={`height:${height};--k-page-viewport-height:${height};`}>
            {children}
        </div>
    );
}

export default function Page() {
    return (
        <Layout title="k-page" path="/components/page">
            <ComponentTitle component="page">
                <p>An opinionated, general-purpose page layout.</p>
            </ComponentTitle>

            <Demo block>
                <PageDemoBox height="20rem">
                    <k-device value="desktop">
                        <k-page flow="fill" variant="seamless">
                            <LayoutDemoCard padding="b" slot="header">
                                <k-code>header</k-code>
                            </LayoutDemoCard>
                            <LayoutDemoCard padding="r" slot="sidebar">
                                <div style="height:10rem;">
                                    <k-code>sidebar</k-code>
                                </div>
                            </LayoutDemoCard>
                            <LayoutDemoCard fill striped>
                                default
                            </LayoutDemoCard>
                            <LayoutDemoCard padding="t" slot="footer">
                                <k-code>footer</k-code>
                            </LayoutDemoCard>
                        </k-page>
                    </k-device>
                </PageDemoBox>
            </Demo>

            <ImportSection component="page" />
            <AttributesSection
                attributes={[
                    {
                        name: "flow",
                        values: ["document", "fill"],
                        default: "document",
                        description: (
                            <>
                                How the page flows in its parent.
                                <k-code>document</k-code> grows with its content, and
                                <k-code>fill</k-code> fills its parent.
                            </>
                        ),
                    },
                    {
                        name: "variant",
                        values: ["default", "seamless:sidebar", "seamless"],
                        default: "default",
                        description: "Applies styling modifications",
                    },
                    {
                        name: "rail",
                        description: "Shows the sidebar-rail-* slots in place of the sidebar's header and footer",
                    },
                    {
                        name: "railtoggle",
                        description: (
                            <>
                                Shows a button in the sidebar footer that toggles <k-code>[rail]</k-code>
                            </>
                        ),
                    },
                    {
                        name: "nofade",
                        description: "Removes the fade effect on the edges of scroll containers",
                    },
                    {
                        name: "sidebaropen",
                        description: "Shows/hides the sidebar drawer (mobile-only)",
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
                        description: "Left of the main area",
                    },
                    { name: "sidebar-header", description: "Above the sidebar, which scrolls beneath it" },
                    {
                        name: "sidebar-rail-header",
                        description: "In place of sidebar-header in the rail, which keeps the header's height",
                    },
                    { name: "sidebar-footer", description: "Below the sidebar" },
                    {
                        name: "sidebar-rail-footer",
                        description: "In place of sidebar-footer in the rail, which keeps the footer's height",
                    },
                    { name: "main-header", description: "Above the main area" },
                    {
                        description: <>The main content area.</>,
                    },
                    { name: "aside", description: "Beside the main area, hidden on mobile" },
                    { name: "main-footer", description: "Below the main area" },
                    { name: "main-dock", description: "Below the main footer" },
                    { name: "footer", description: "A full-width strip at the bottom" },
                    { name: "dock", description: "A full-width strip below the footer" },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "banner", description: "The banner strip" },
                    { name: "header", description: "The top bar" },
                    { name: "subheader", description: "The strip under the header" },
                    { name: "sidebar-header", description: "The region above the sidebar" },
                    { name: "sidebar-footer", description: "The region below the sidebar" },
                    { name: "main-header", description: "The region above the main area" },
                    { name: "main", description: "The main area" },
                    { name: "main-footer", description: "The region below the main area" },
                    { name: "main-dock", description: "The region below the main footer" },
                    { name: "footer", description: "The strip at the bottom" },
                    { name: "dock", description: "The strip below the footer" },
                ]}
            />

            <UsageSection>
                <k-section label="Flow" link:path flex="column" gap="card">
                    <p>
                        With <k-code>document</k-code>, the page grows with the default slot content. All headers,
                        docks, the sidebar and the aside stay in place.
                    </p>
                    <Demo block>
                        <PageDemoBox height="30rem">
                            <k-device value="desktop">
                                <k-page class="pr-line" variant="seamless">
                                    <LayoutDemoCard padding="b" slot="banner">
                                        <k-code>banner</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="header">
                                        <k-code>header</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="subheader">
                                        <k-code>subheader</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard fill padding="r" slot="sidebar">
                                        <div style="height:10rem;" class="flex flex-column justify-content-cente">
                                            <p>
                                                <k-code>sidebar</k-code>
                                            </p>
                                        </div>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="main-header">
                                        <k-code>main-header</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard striped>
                                        <div style="height:40rem;">
                                            <p>default</p>
                                        </div>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="l" slot="aside">
                                        <div style="height:5rem;">
                                            <p>
                                                <k-code>aside</k-code>
                                            </p>
                                        </div>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="main-dock">
                                        <k-code>main-dock</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="footer">
                                        <k-code>footer</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="dock">
                                        <k-code>dock</k-code>
                                    </LayoutDemoCard>
                                </k-page>
                            </k-device>
                        </PageDemoBox>
                    </Demo>
                    <p>
                        With <k-code>fill</k-code>, the page fills its parent.
                    </p>
                    <Demo block>
                        <PageDemoBox height="30rem">
                            <k-device value="desktop">
                                <k-page flow="fill" variant="seamless">
                                    <LayoutDemoCard padding="b" slot="banner">
                                        <k-code>banner</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="header">
                                        <k-code>header</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="subheader">
                                        <k-code>subheader</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard fill padding="r" slot="sidebar">
                                        <k-code>sidebar</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="b" slot="main-header">
                                        <k-code>main-header</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard striped fill>
                                        default
                                    </LayoutDemoCard>
                                    <LayoutDemoCard fill padding="l" slot="aside">
                                        <k-code>aside</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="main-dock">
                                        <k-code>main-dock</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="footer">
                                        <k-code>footer</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard padding="t" slot="dock">
                                        <k-code>dock</k-code>
                                    </LayoutDemoCard>
                                </k-page>
                            </k-device>
                        </PageDemoBox>
                    </Demo>
                </k-section>

                <k-section label="Seamless variants" link:path flex="column" gap="card">
                    <p>
                        By default, the page has some borders between certain slots. Set the <k-code>[variant]</k-code>{" "}
                        to hide them.
                    </p>
                    <Demo block>
                        <PageDemoBox height="15rem">
                            <k-device value="desktop">
                                <k-page fill>
                                    <LayoutDemoCard color="background" slot="header">
                                        <k-code>header</k-code>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard color="background" slot="sidebar">
                                        <div style="height:8rem;" class="flex flex-column justify-content-center">
                                            <k-code>sidebar</k-code>
                                        </div>
                                    </LayoutDemoCard>
                                    <LayoutDemoCard color="background" fill>
                                        <p>default</p>
                                    </LayoutDemoCard>
                                </k-page>
                            </k-device>
                        </PageDemoBox>
                    </Demo>
                </k-section>

                <k-section label="Sidebar rail" link:path flex="column" gap="card">
                    <p>
                        With <k-code>[rail]</k-code>, the page shows the <k-code>sidebar-rail-header</k-code> and{" "}
                        <k-code>sidebar-rail-footer</k-code> slots in place of <k-code>sidebar-header</k-code> and{" "}
                        <k-code>sidebar-footer</k-code>. <k-code>[railtoggle]</k-code> adds a button to the sidebar's
                        footer that toggles it.
                    </p>
                    <Demo block>
                        <PageDemoBox height="15rem">
                            <k-device value="desktop">
                                <k-page flow="fill" rail railtoggle>
                                    <k-sidebar slot="sidebar">
                                        <k-sidebar-item icon="inbox">Inbox</k-sidebar-item>
                                        <k-sidebar-item icon="send">Sent</k-sidebar-item>
                                    </k-sidebar>
                                    <LayoutDemoCard fill padding="l">
                                        <p>default</p>
                                    </LayoutDemoCard>
                                </k-page>
                            </k-device>
                        </PageDemoBox>
                    </Demo>
                </k-section>

                <k-section label="Sidebar drawer" link:path flex="column" gap="card">
                    <p>
                        On mobile, a slotted sidebar becomes a drawer, opened by a menu button at the end of the header.
                    </p>
                    <Demo block>
                        <iframe
                            title="Sidebar drawer"
                            src={url("demos/page-drawer/")}
                            style="width:100%;height:16rem;border:0;"
                        />
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:page:closesidebar",
                        description: <>Closes the sidebar drawer</>,
                    },
                    {
                        name: "k:page:railsidebar",
                        description: (
                            <>
                                Narrows the sidebar to a rail, by setting <k-code>rail</k-code>
                            </>
                        ),
                    },
                    {
                        name: "k:page:unrailsidebar",
                        description: (
                            <>
                                Widens the sidebar, by clearing <k-code>rail</k-code>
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
