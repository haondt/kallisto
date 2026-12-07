import { url } from "../../../config.ts";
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
import { SHOW_HIDE } from "../../domain/popover.ts";
import { Layout } from "../../layout.tsx";

export default function ContextMenu() {
    return (
        <Layout title="k-context-menu" path="/components/context-menu">
            <ComponentTitle component="context-menu">
                <p>A menu that opens at the pointer when an element is right-clicked.</p>
            </ComponentTitle>

            <Demo>
                <k-frame id="context-menu-demo-region" template="card">
                    Right-click anywhere here
                </k-frame>
                <k-context-menu anchor="#context-menu-demo-region">
                    <k-menu-item>Rename</k-menu-item>
                    <k-menu-item>Duplicate</k-menu-item>
                    <k-menu-hr></k-menu-hr>
                    <k-menu-item>Delete</k-menu-item>
                </k-context-menu>
            </Demo>

            <ImportSection component="context-menu" />
            <AttributesSection
                attributes={[
                    {
                        name: "anchor",
                        required: true,
                        description: (
                            <>
                                <a hx-boost="true" href={url("concepts/selecting-elements")}>
                                    Extended CSS selector
                                </a>{" "}
                                for the element it opens beside.
                            </>
                        ),
                    },
                    {
                        name: "open",
                        description: "Whether the menu is showing",
                    },
                ]}
            />

            <SlotsSection slots={[{ description: "The menu items, and menu hrs between them" }]} />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Where it opens" link:path gap="card" flex="column">
                    <p>
                        The menu opens at the pointer, and a right-click while it is open moves it. It is a{" "}
                        <a hx-boost="true" href={url("components/menu")}>
                            Menu
                        </a>{" "}
                        that always opens on <k-code>contextmenu</k-code>
                        at the pointer, and the browser's own menu doesn't show.
                    </p>
                </k-section>
                <k-section label="Anchoring" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[anchor]</k-code> attribute points to the element the menu is bound to. See{" "}
                        <a hx-boost="true" href={url("components/popover#usage_anchoring")}>
                            <ComponentTag component="popover" /> Anchoring
                        </a>
                        .
                    </p>
                </k-section>
            </UsageSection>

            <EventsSection events={[{ family: "on-off", subject: "menu", wording: SHOW_HIDE }]} />

            <PassiveSection
                behaviors={[
                    {
                        active: (
                            <>
                                A <k-code>k:trigger:on</k-code>, <k-code>k:trigger:off</k-code> or{" "}
                                <k-code>k:trigger:toggle</k-code> event sent to the menu opens or closes it
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:on</k-code> or <k-code>k:before:off</k-code> only
                            </>
                        ),
                    },
                    {
                        active: (
                            <>
                                Right-clicking the anchor fires <k-code>k:before:on</k-code>, sets{" "}
                                <k-code>[open]</k-code> and fires <k-code>k:after:on</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:on</k-code> only. The browser's own menu still doesn't show
                            </>
                        ),
                    },
                    {
                        active: (
                            <>
                                Pressing Escape or Tab, choosing an item, pressing outside or scrolling fires{" "}
                                <k-code>k:before:off</k-code>, removes <k-code>[open]</k-code> and fires{" "}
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

            <VariablesSection component="context-menu" />
        </Layout>
    );
}
