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

const SIZES = ["s", "m", "l", "xl"];
const COLORS = ["text-strong", "text", "text-weak", "primary", "accent", "danger", "success", "secret"];

export default function Spinner() {
    return (
        <Layout title="k-spinner" path="/components/spinner">
            <ComponentTitle component="spinner">
                <p>A spinning indicator.</p>
            </ComponentTitle>

            <Demo>
                <k-spinner></k-spinner>
            </Demo>

            <ImportSection component="spinner" />
            <AttributesSection
                attributes={[
                    {
                        name: "size",
                        values: SIZES,
                        default: "m",
                        description: "How big the spinner is",
                    },
                    {
                        name: "color",
                        values: COLORS,
                        default: "",
                        description: (
                            <>
                                The spinner's color. Defaults to <k-code>currentColor</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <SlotsSection slots={[]} />

            <PartsSection parts={[{ name: "spinner", description: "The wrapper that spins" }]} />

            <UsageSection>
                <k-section label="Sizes and colors" link:path gap="card" flex="column">
                    <p>Each size scales the spinner, and each color tints it.</p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th></k-th>
                                    {COLORS.map((color) => (
                                        <k-th>
                                            <k-code>{color}</k-code>
                                        </k-th>
                                    ))}
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {SIZES.map((size) => (
                                    <k-tr>
                                        <k-th>
                                            <k-code>{size}</k-code>
                                        </k-th>
                                        {COLORS.map((color) => (
                                            <k-td>
                                                <k-spinner size={size} color={color}></k-spinner>
                                            </k-td>
                                        ))}
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <VariablesSection component="spinner" />
        </Layout>
    );
}
