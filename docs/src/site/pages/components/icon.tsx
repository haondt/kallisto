import { url } from "../../../config.ts";
import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

export default function Icon() {
    return (
        <Layout title="k-icon" path="/components/icon">
            <k-frame flex="column" gap="panel">
                <ComponentTitle component="icon">
                    <p>An SVG icon shown by name.</p>
                </ComponentTitle>

                <Demo>{`
                    <k-icon name="sparkle"></k-icon>
                `}</Demo>

                <ImportSection component="icon" />
                <AttributesSection
                    attributes={[
                        {
                            name: "name",
                            required: true,
                            description: (
                                <>
                                    The icon to show. See{" "}
                                    <a href={url("configuration/providing-icons")}>Providing icons</a> for where icons
                                    come from
                                </>
                            ),
                        },
                        {
                            name: "size",
                            values: ["s", "m", "l", "xl"],
                            default: "m",
                            description: "How big the icon is",
                        },
                    ]}
                />

                <SlotsSection slots={[]} />

                <PartsSection parts={[{ name: "icon", description: "The icon's wrapper around the SVG" }]} />

                <k-section label="Usage" indent:desktop flex="column" gap="card">
                    <k-section label="Sizes" gap="card" flex="column">
                        <p>Each size scales the icon, and the default size is set by a variable.</p>
                        <Demo>{`
                            <k-table variant="grid:borderless" maxwidth="shrink">
                                <k-thead>
                                    <k-tr>
                                        ${["s", "m", "l", "xl"].map((size) => `<k-th><k-code>${size}</k-code></k-th>`).join(`\n${" ".repeat(40)}`)}
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    <k-tr>
                                        ${["s", "m", "l", "xl"].map((size) => `<k-td><k-icon name="sparkle" size="${size}"></k-icon></k-td>`).join(`\n${" ".repeat(40)}`)}
                                    </k-tr>
                                </k-tbody>
                            </k-table>
                        `}</Demo>
                    </k-section>
                </k-section>

                <EventsSection events={[]} />

                <PassiveSection behaviors={[]} />

                <VariablesSection component="icon" />
            </k-frame>
        </Layout>
    );
}
