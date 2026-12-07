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
import { Layout } from "../../layout.tsx";

export default function Device() {
    return (
        <Layout title="k-device" path="/components/device">
            <ComponentTitle component="device">
                <p>
                    Override device-specific behavior, ignoring the viewport width. See{" "}
                    <a hx-boost="true" href={url("styling/breakpoints")}>
                        Breakpoints
                    </a>
                    .
                </p>
            </ComponentTitle>

            <Demo block>
                <k-device value="mobile">
                    <k-section label="Indented on mobile" indent:mobile>
                        <p>This indent is usually only visible on narrow (mobile) screens.</p>
                    </k-section>
                </k-device>
                <k-device value="desktop">
                    <k-section label="Indented on desktop" indent:desktop>
                        <p>This indent is usually only visible on wide (desktop) screens.</p>
                    </k-section>
                </k-device>
            </Demo>

            <ImportSection component="device" />
            <AttributesSection
                attributes={[
                    {
                        name: "value",
                        values: ["mobile", "desktop", "auto"],
                        description: "The device the components inside act as",
                    },
                ]}
            />

            <SlotsSection slots={[{ description: "The content" }]} />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Setting and unsetting the override" link:path flex="column" gap="card">
                    <p>
                        Wrap components in <ComponentTag component="device" /> to override the device for all its
                        descendants. A nested <ComponentTag component="device" /> will override its ancestors.
                    </p>
                    <Demo block>
                        <k-device value="mobile">
                            <k-section label="Section 1" indent:mobile>
                                <p>This indent is usually only visible on mobile, but the device is overridden.</p>
                            </k-section>
                            <k-device value="auto">
                                <k-section label="Section 2" indent:mobile>
                                    <p>
                                        This indent is only visible on mobile, and remains so, since the nested{" "}
                                        <k-code safe>{"<k-device>"}</k-code> returns the device to <k-code>auto</k-code>
                                        .
                                    </p>
                                </k-section>
                            </k-device>
                        </k-device>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="device" />
        </Layout>
    );
}
