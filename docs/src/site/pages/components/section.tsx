import { url } from "../../../config.ts";
import { ANY_VALUE, AttributesSection, VARIANT_DESCRIPTION } from "../../components/attributes-section.tsx";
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
import { STATUS_COLOR_NAMES } from "../../domain/status.ts";
import { Layout } from "../../layout.tsx";

const SPACINGS = ["none", "line", "control", "card", "panel", "article", "s", "m", "l", "xl", "2xl"];
const GRIDS = [
    "2",
    "2-collapsible",
    "fill-2",
    "fill-2-collapsible",
    "3",
    "3-collapsible",
    "fill-3",
    "fill-3-collapsible",
    "4",
    "4-collapsible",
    "fill-4",
    "fill-4-collapsible",
];
const VARIANTS = ["title", "subtitle", "label"] as const;

export default function Section() {
    return (
        <Layout title="k-section" path="/components/section">
            <ComponentTitle component="section" />

            <Demo>
                <k-section label="Section title" flex="column" gap="card">
                    <p>The content of the section.</p>
                </k-section>
            </Demo>

            <ImportSection component="section" />
            <AttributesSection
                attributes={[
                    { name: "label", values: [ANY_VALUE], description: "The header text" },
                    {
                        name: "variant",
                        values: [...VARIANTS],
                        default: "subtitle",
                        description: VARIANT_DESCRIPTION,
                    },
                    { name: "color", values: STATUS_COLOR_NAMES, description: "The header's color" },
                    { name: "collapsible", description: "Lets the header open and close the section" },
                    { name: "collapsed", description: "Whether a collapsible section is closed" },
                    { name: "indent", description: "Adds a border and padding on the left side of the content" },
                    {
                        name: "indent:desktop",
                        description: (
                            <>
                                <k-code>[indent]</k-code>, on{" "}
                                <a hx-boost="true" href={url("styling/breakpoints")}>
                                    desktop
                                </a>{" "}
                                only
                            </>
                        ),
                    },
                    {
                        name: "indent:mobile",
                        description: (
                            <>
                                <k-code>[indent]</k-code>, on{" "}
                                <a hx-boost="true" href={url("styling/breakpoints")}>
                                    mobile
                                </a>{" "}
                                only
                            </>
                        ),
                    },
                    {
                        name: "link",
                        description: (
                            <>
                                Shows an anchor link to the section and generates an <k-code>[id]</k-code> if the
                                section doesn't already have one.
                            </>
                        ),
                    },
                    {
                        name: "link:path",
                        description: (
                            <>
                                <k-code>[link]</k-code>, but includes ancestor sections in generated{" "}
                                <k-code>[id]</k-code> attributes.
                            </>
                        ),
                    },
                    {
                        name: "flex",
                        values: ["column", "row", "column-wrap", "row-wrap", "responsive"],
                        description: "Lays the content out as a flex container, in the given direction",
                    },
                    {
                        name: "grid",
                        values: GRIDS,
                        description: "Lays the content out as a grid with the given columns",
                    },
                    {
                        name: "gap",
                        values: SPACINGS,
                        description: "The spacing between the content's children",
                    },
                    {
                        name: "justify",
                        values: ["start", "end", "center", "space-between", "space-around"],
                        description: "How the content's children are distributed along the main axis",
                    },
                    {
                        name: "align",
                        values: ["start", "end", "center", "stretch"],
                        description: "How the content's children are aligned on the cross axis",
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
                                The header text, in place of <k-code>[label]</k-code>
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "header", description: "The header" },
                    { name: "content", description: "The content" },
                    { name: "anchor", description: "The link in the header" },
                ]}
            />

            <UsageSection>
                <k-section label="Variants" link:path gap="card" flex="column">
                    <p>
                        <k-code>title</k-code> and <k-code>subtitle</k-code> headers are headings, and{" "}
                        <k-code>label</k-code> looks like a subtitle without being one.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>[variant]</k-code>
                                    </k-th>
                                    {VARIANTS.map((variant) => (
                                        <k-th>
                                            <k-code>{variant}</k-code>
                                        </k-th>
                                    ))}
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>Example</k-td>
                                    {VARIANTS.map((variant) => (
                                        <k-td>
                                            <k-section variant={variant} label="Section"></k-section>
                                        </k-td>
                                    ))}
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Colors" link:path gap="card" flex="column">
                    <p>
                        Set <k-code>[color]</k-code> to draw the header in another color.
                    </p>
                    <Demo>
                        <k-table variant="grid:borderless" maxwidth="shrink">
                            <k-thead>
                                <k-tr>
                                    <k-th>
                                        <k-code>[color]</k-code>
                                    </k-th>
                                    <k-th>Example</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                {STATUS_COLOR_NAMES.map((color) => (
                                    <k-tr>
                                        <k-td>
                                            <k-code>{color}</k-code>
                                        </k-td>
                                        <k-td>
                                            <k-section color={color} label="Section"></k-section>
                                        </k-td>
                                    </k-tr>
                                ))}
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Header flourishes" link:path gap="card" flex="column">
                    <p>
                        <k-code safe>{"[collapsible]"}</k-code>, <k-code safe>{"[link]"}</k-code>, and the related
                        attributes can be used to add extra controls around the header.
                    </p>
                    <Demo>
                        <k-section flex="column" gap="line" indent label="Parent">
                            <k-section indent label="Child 1">
                                <k-section indent label="Grandchild 1" link>
                                    My section uses <k-code>[link]</k-code>, which set its <k-code>id</k-code> to
                                    <k-code>#grandchild-1</k-code>.
                                </k-section>
                            </k-section>
                            <k-section flex="column" gap="line" indent label="Child 2">
                                <k-section indent label="Grandchild 1" link:path>
                                    My section uses <k-code>[link:path]</k-code>, which set its <k-code>id</k-code> to
                                    <k-code>#...parent_child-2_grandchild-1</k-code>.
                                </k-section>
                                <k-section collapsible collapsed indent label="Grandchild 2">
                                    I am collapsible.
                                </k-section>
                            </k-section>
                        </k-section>
                    </Demo>
                </k-section>

                <k-section label="Controlling layout" link:path gap="card" flex="column">
                    <p>
                        The layout attributes (<k-code>[flex]</k-code>, <k-code>[gap]</k-code>, etc) can be used to lay
                        out the content. The attributes are a subset of those in{" "}
                        <a hx-boost="true" href={url("components/frame")}>
                            <ComponentTag component="frame" />
                        </a>
                        , and for more bespoke layouts, a <ComponentTag component="frame" /> or a plain{" "}
                        <k-code safe>{"<div>"}</k-code>
                        can instead be slotted in.
                    </p>
                    <Demo>
                        <k-section indent label="Chips" flex="row-wrap" gap="line">
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                            <k-chip>chip</k-chip>
                        </k-section>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:before:toggle",
                        detail: [
                            {
                                name: "state",
                                description: "on if the section is about to open, off if it is about to close",
                            },
                        ],
                        cancelEffect: "The section stays as it is",
                        description: "Fires before the section collapses or expands.",
                    },
                    {
                        name: "k:after:toggle",
                        detail: [{ name: "state", description: "on if the section opened, off if it closed" }],
                        cancelEffect: "",
                        description: "Fires after the section collapses or expands.",
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        active: "Clicking the header of a collapsible section opens or closes it, and a URL hash that points into it opens it",
                        passive: (
                            <>
                                Fires <k-code>k:before:toggle</k-code> and leaves the section as it is
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="section" />
        </Layout>
    );
}
