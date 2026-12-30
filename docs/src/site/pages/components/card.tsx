import {
    ANY_VALUE,
    AttributesSection,
    TEMPLATE_DESCRIPTION,
    VARIANT_DESCRIPTION,
} from "../../components/attributes-section.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { MatrixCorner } from "../../components/matrix-corner.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

const COLORS = [
    "default",
    "text-strong",
    "text",
    "text-weak",
    "primary",
    "accent",
    "danger",
    "success",
    "warning",
    "secret",
];

const TEMPLATES = ["info", "attention", "important", "success", "warning", "danger", "secret"];

export default function Card() {
    return (
        <Layout title="k-card" path="/components/card">
            <ComponentTitle component="card" />

            <Demo>
                <k-card label="Backups">
                    <p>The last backup finished an hour ago.</p>
                </k-card>
            </Demo>

            <ImportSection component="card" />
            <AttributesSection
                attributes={[
                    {
                        name: "variant",
                        values: ["fill", "outline"],
                        default: "outline",
                        description: VARIANT_DESCRIPTION,
                    },
                    {
                        name: "color",
                        values: COLORS,
                        defaultText: "the template's color, otherwise neutral",
                        description: "The color the variant is drawn in",
                    },
                    {
                        name: "label",
                        values: [ANY_VALUE],
                        description: <>The text of the header</>,
                    },
                    {
                        name: "template",
                        values: TEMPLATES,
                        description: TEMPLATE_DESCRIPTION,
                    },
                    {
                        name: "spacing",
                        values: ["card", "panel", "line"],
                        default: "card",
                        description: "The padding, and the gap between the content",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    { description: "The content" },
                    {
                        name: "label",
                        description: (
                            <>
                                The header, in place of <k-code>[label]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[{ name: "frame", description: "The card's frame" }]} />

            <UsageSection>
                <k-section label="Variants and colors" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[variant]</k-code> and <k-code>[color]</k-code> attributes can be combined to
                        produce a number of different styles. The <k-code>default</k-code> color is neutral: the border
                        color for <k-code>outline</k-code> and the strong background for <k-code>fill</k-code>.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <MatrixCorner across="color" down="variant" />
                                    {COLORS.map((color) => (
                                        <k-th>
                                            <k-code>{color}</k-code>
                                        </k-th>
                                    ))}
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {["fill", "outline"].map((variant) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{variant}</k-code>
                                        </k-td>
                                        {COLORS.map((color) => (
                                            <k-td>
                                                <k-card variant={variant} color={color} label="Label">
                                                    Content
                                                </k-card>
                                            </k-td>
                                        ))}
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>
                <k-section label="Labels" link:path gap="card" flex="column">
                    <p>
                        The header is the <k-code>[label]</k-code> attribute, or markup in the <k-code>label</k-code>{" "}
                        slot. A card with neither has no header.
                    </p>
                    <Demo>
                        <k-card label="From the attribute">Content</k-card>
                        <k-card>
                            <span slot="label">
                                From the <k-code>label</k-code> slot
                            </span>{" "}
                            Content
                        </k-card>
                        <k-card>Without a label</k-card>
                    </Demo>
                </k-section>
                <k-section label="Spacing" link:path gap="card" flex="column">
                    <p>
                        The <k-code>[spacing]</k-code> attribute makes a card tighter or roomier.
                    </p>
                    <Demo>
                        {["line", "card", "panel"].map((spacing) => (
                            <k-card spacing={spacing} label={spacing}>
                                <span>First</span>
                                <span>Second</span>
                            </k-card>
                        ))}
                    </Demo>
                </k-section>
                <k-section label="Templates" link:path gap="card" flex="column">
                    <p>
                        A template sets the color and a label with an icon, for notices. A <k-code>[color]</k-code> or{" "}
                        <k-code>[label]</k-code> on the card takes the template's place.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <MatrixCorner across="template" down="variant" />
                                    {TEMPLATES.map((template) => (
                                        <k-th>
                                            <k-code>{template}</k-code>
                                        </k-th>
                                    ))}
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {["fill", "outline"].map((variant) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{variant}</k-code>
                                        </k-td>
                                        {TEMPLATES.map((template) => (
                                            <k-td>
                                                <k-card variant={variant} template={template}>
                                                    Content
                                                </k-card>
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

            <VariablesSection component="card" />
        </Layout>
    );
}
