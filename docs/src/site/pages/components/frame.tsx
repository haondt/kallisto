import { AttributesSection } from "../../components/attributes-section.tsx";
import { ComponentTag } from "../../components/component-tag.tsx";
import { ComponentTitle } from "../../components/component-title.tsx";
import { Demo } from "../../components/demo.tsx";
import { EventsSection } from "../../components/events-section/events-section.tsx";
import { ImportSection } from "../../components/import-section.tsx";
import { LiteSection } from "../../components/lite-section.tsx";
import { PartsSection } from "../../components/parts-section.tsx";
import { PassiveSection } from "../../components/passive-section.tsx";
import { SlotsSection } from "../../components/slots-section.tsx";
import { UsageSection } from "../../components/usage-section.tsx";
import { VariablesSection } from "../../components/variables-section.tsx";
import { Layout } from "../../layout.tsx";

const SPACINGS = ["none", "line", "control", "card", "panel", "article", "s", "m", "l", "xl", "2xl"];
const TEMPLATES = ["panel", "card", "button-container", "chip-container"];
const FLEXES = ["column", "row", "column-wrap", "row-wrap", "responsive"];
const GRIDS = [
    "2",
    "fill-2",
    "fill-2-collapsible",
    "3",
    "fill-3",
    "fill-3-collapsible",
    "4",
    "fill-4",
    "fill-4-collapsible",
];
const BORDERS = ["none", "control", "card", "panel"];
const RADII = ["none", "default", "card", "panel"];

export default function Frame() {
    return (
        <Layout title="k-frame" path="/components/frame">
            <ComponentTitle component="frame">
                <p>A general-purpose layout container.</p>
            </ComponentTitle>

            <Demo>
                <k-frame template="card" flex="column">
                    <p>A flex layout</p>
                    <p>With padding and spacing</p>
                </k-frame>
            </Demo>

            <ImportSection component="frame" />
            <AttributesSection
                attributes={[
                    {
                        name: "template",
                        values: TEMPLATES,
                        description: "A set of defaults for other attributes, each of which may be overridden",
                    },
                    {
                        name: "flex",
                        values: FLEXES,
                        description: "Lays the content out as a flex container",
                    },
                    {
                        name: "grid",
                        values: GRIDS,
                        description: "Lays the content out as a grid",
                    },
                    {
                        name: "justify",
                        values: ["start", "end", "center", "space-between", "space-around"],
                        description: "How the children are distributed along the main axis",
                    },
                    {
                        name: "align",
                        values: ["start", "end", "center", "stretch"],
                        description: "How the children are aligned on the cross axis",
                    },
                    { name: "gap", values: SPACINGS, description: "The spacing between the children" },
                    {
                        name: "padding",
                        values: SPACINGS,
                        description: "The spacing between the border and the children",
                    },
                    { name: "spacing", values: SPACINGS, description: "Sets both gap and padding" },
                    {
                        name: "border",
                        values: BORDERS,
                        description: "Styling templates for the frame's border",
                    },
                    { name: "radius", values: RADII, description: "The border radius" },
                    { name: "clickable", description: "Adds styling to indicate the frame is clickable" },
                ]}
            />

            <SlotsSection slots={[{ description: "The content" }]} />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Templates" link:path flex="column" gap="card">
                    <p>Templates give the frame attributes a set of default values.</p>
                    <Demo block>
                        <k-table variant="grid:borderless">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>[template]</k-code>
                                    </k-th>
                                    <k-th grow>Example</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>
                                        <k-code>panel</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-frame template="panel">Content</k-frame>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>card</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-frame template="card">Content</k-frame>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>button-container</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-frame template="button-container">
                                            <k-button>Button</k-button>
                                            <k-button>Button</k-button>
                                            <k-button>Button</k-button>
                                        </k-frame>
                                    </k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>
                                        <k-code>chip-container</k-code>
                                    </k-td>
                                    <k-td>
                                        <k-frame template="chip-container">
                                            <k-chip>chip</k-chip>
                                            <k-chip>chip</k-chip>
                                            <k-chip>chip</k-chip>
                                        </k-frame>
                                    </k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Clickable" link:path flex="column" gap="card">
                    <p>Styles the border and pointer to appear responsive to clicks and hovers.</p>
                    <Demo block>
                        <k-frame template="card" clickable>
                            You can click on me!
                        </k-frame>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <LiteSection
                component="frame"
                attributes={[
                    "template",
                    "flex",
                    "grid",
                    "justify",
                    "align",
                    "gap",
                    "padding",
                    "spacing",
                    "border",
                    "radius",
                    "clickable",
                ]}
                differences={[
                    <>
                        <k-code>[flex="responsive"]</k-code> follows the viewport, or <k-code>[device]</k-code> set on
                        the element itself. <ComponentTag component="device" /> and <k-code>[device:inherited]</k-code>{" "}
                        have no effect.
                    </>,
                    <>
                        It has no <k-code>ready</k-code> state.
                    </>,
                ]}
            />

            <VariablesSection component="frame" />
        </Layout>
    );
}
