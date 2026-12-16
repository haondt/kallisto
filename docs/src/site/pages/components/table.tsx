import { TABLE_ALIGNS, TABLE_VARIANTS } from "kallisto";
import {
    AttributesSection,
    describeWrap,
    SubcomponentsTable,
    VARIANT_DESCRIPTION,
} from "../../components/attributes-section.tsx";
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

const SPAN_ATTRIBUTES = [
    { name: "colspan", default: "1", description: "How many columns the cell spans" },
    { name: "rowspan", default: "1", description: "How many rows the cell spans" },
];

const _MAX_WIDTHS_DEMO = ["shrink", "m", "full"];

export default function Table() {
    return (
        <Layout title="k-table" path="/components/table">
            <ComponentTitle component="table" />

            <Demo block>
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th sortable>Name</k-th>
                            <k-th sortable>Team</k-th>
                            <k-th grow>Role</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>Ada</k-td>
                            <k-td>Platform</k-td>
                            <k-td>Engineer</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>Grace</k-td>
                            <k-td>Compilers</k-td>
                            <k-td>Lead</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>Linus</k-td>
                            <k-td>Kernel</k-td>
                            <k-td>Engineer</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </Demo>

            <ImportSection component="table" />
            <AttributesSection
                attributes={[
                    {
                        name: "variant",
                        values: Object.values(TABLE_VARIANTS),
                        default: "table",
                        description: VARIANT_DESCRIPTION,
                    },
                    {
                        name: "maxwidth",
                        values: ["shrink", "s", "m", "l", "xl", "full"],
                        default: "full",
                        description: "How wide the table can grow",
                    },
                    {
                        name: "align",
                        values: Object.values(TABLE_ALIGNS),
                        description: "The horizontal alignment of cell contents",
                    },
                    {
                        name: "noscroll",
                        description: "Prevents the table from being scrollable",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        description: (
                            <>
                                The <k-code safe>{"<k-thead>"}</k-code> and <k-code safe>{"<k-tbody>"}</k-code> row
                                groups
                            </>
                        ),
                    },
                ]}
            />

            <PartsSection parts={[]} />

            <UsageSection>
                <k-section label="Subcomponents" link:path flex="column" gap="card">
                    <SubcomponentsTable
                        subcomponents={[
                            { tag: "k-thead", description: "A group of header rows", attributes: [] },
                            { tag: "k-tbody", description: "A group of body rows", attributes: [] },
                            { tag: "k-tr", description: "A row of cells", attributes: [] },
                            {
                                tag: "k-th",
                                description: "A header cell",
                                attributes: [
                                    ...SPAN_ATTRIBUTES,
                                    {
                                        name: "wrap",
                                        values: ["wrap", "nowrap"],
                                        default: "wrap",
                                        description: describeWrap("long cell content"),
                                    },
                                    {
                                        name: "grow",
                                        description: "Consume the remaining width of the table",
                                    },
                                    {
                                        name: "sortable",
                                        description:
                                            "Adds a sort button, which sorts the table by this column when clicked",
                                    },
                                    {
                                        name: "sort",
                                        values: ["ascending", "descending"],
                                        description:
                                            "The direction the table is sorted in by this column. Only one column can have this at a time",
                                    },
                                    {
                                        name: "filter",
                                        description:
                                            "Filter the rows of the table by whether their cells in this column contain the text. Case-insensitive.",
                                    },
                                    {
                                        name: "filter:strict",
                                        description: (
                                            <>
                                                Like <k-code>[filter]</k-code>, but respects case, and a group of rows
                                                tied by a <k-code>[rowspan]</k-code> is shown only if all of them match
                                            </>
                                        ),
                                    },
                                    {
                                        name: "filter:regex",
                                        description: (
                                            <>
                                                Like <k-code>[filter]</k-code>, but the text is a regular expression
                                            </>
                                        ),
                                    },
                                    {
                                        name: "filter:regex:strict",
                                        description: (
                                            <>
                                                Like <k-code>[filter]</k-code>, but the text is a regular expression,
                                                and a group of rows tied by a <k-code>[rowspan]</k-code> is shown only
                                                if all of them match
                                            </>
                                        ),
                                    },
                                ],
                            },
                            {
                                tag: "k-td",
                                description: "A body cell",
                                attributes: [
                                    ...SPAN_ATTRIBUTES,
                                    {
                                        name: "value",
                                        description: "Override the value for sorting and filtering",
                                    },
                                ],
                            },
                        ]}
                    />
                </k-section>

                <k-section label="Variants" link:path flex="column" gap="card" align="start">
                    <k-lite-frame grid="2-collapsible" gap="card">
                        {Object.values(TABLE_VARIANTS).map((variant) => (
                            <k-lite-frame template="card" flex="column">
                                <k-code>[variant="{variant}"]</k-code>
                                <k-table variant={variant} maxwidth="shrink">
                                    <k-thead>
                                        <k-tr>
                                            <k-th>Name</k-th>
                                            <k-th>Team</k-th>
                                        </k-tr>
                                    </k-thead>
                                    <k-tbody>
                                        <k-tr>
                                            <k-td>Ada</k-td>
                                            <k-td>Platform</k-td>
                                        </k-tr>
                                        <k-tr>
                                            <k-td>Grace</k-td>
                                            <k-td>Compilers</k-td>
                                        </k-tr>
                                    </k-tbody>
                                </k-table>
                            </k-lite-frame>
                        ))}
                    </k-lite-frame>
                </k-section>

                <k-section label="Alignment" link:path flex="column" gap="card" align="start">
                    <k-lite-frame grid="2-collapsible" gap="card">
                        {Object.values(TABLE_ALIGNS).map((align) => (
                            <k-lite-frame template="card" flex="column">
                                <k-code>[align="{align}"]</k-code>
                                <k-table align={align} maxwidth="shrink">
                                    <k-thead>
                                        <k-tr>
                                            <k-th>Name</k-th>
                                            <k-th grow style="min-width: 10rem;">
                                                Team
                                            </k-th>
                                        </k-tr>
                                    </k-thead>
                                    <k-tbody>
                                        <k-tr>
                                            <k-td>Ada</k-td>
                                            <k-td>Platform</k-td>
                                        </k-tr>
                                    </k-tbody>
                                </k-table>
                            </k-lite-frame>
                        ))}
                    </k-lite-frame>
                </k-section>

                <k-section label="Sorting" link:path flex="column" gap="card">
                    <p>
                        A <k-code>[sortable]</k-code> header has a button that cycles its column through ascending,
                        descending and the original order. When given, a cells <k-code>[value]</k-code> is used for
                        comparison instead of it's body.
                    </p>
                    <Demo block>
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th sortable sort="ascending">
                                        Name
                                    </k-th>
                                    <k-th sortable>Age</k-th>
                                    <k-th sortable>Joined</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>Cleo</k-td>
                                    <k-td>10</k-td>
                                    <k-td value="2021-04">April 2021</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Ada</k-td>
                                    <k-td>9</k-td>
                                    <k-td value="2020-11">November 2020</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Bob</k-td>
                                    <k-td>100</k-td>
                                    <k-td value="2019-02">February 2019</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Filtering" link:path flex="column" gap="card">
                    <p>
                        A <k-code>[filter]</k-code> on a header hides the body rows that don't match.
                    </p>
                    <Demo block>
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th>All rows</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>One</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Two</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Three</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Four</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                        <k-table>
                            <k-thead>
                                <k-tr>
                                    <k-th filter:regex="e$">Only rows that end with "e"</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td>One</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Two</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Three</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td>Four</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Spanning cells" link:path flex="column" gap="card">
                    <p>
                        <k-code>[colspan]</k-code> and <k-code>[rowspan]</k-code> group headers and join the cells.
                    </p>
                    <Demo block>
                        <k-table variant="grid">
                            <k-thead>
                                <k-tr>
                                    <k-th rowspan="2">Name</k-th>
                                    <k-th colspan="2">Scores</k-th>
                                </k-tr>
                                <k-tr>
                                    <k-th>Math</k-th>
                                    <k-th>Art</k-th>
                                </k-tr>
                            </k-thead>
                            <k-tbody>
                                <k-tr>
                                    <k-td rowspan="2">Ada</k-td>
                                    <k-td>9</k-td>
                                    <k-td>7</k-td>
                                </k-tr>
                                <k-tr>
                                    <k-td colspan="2">Retake pending</k-td>
                                </k-tr>
                            </k-tbody>
                        </k-table>
                    </Demo>
                </k-section>

                <k-section label="Wide tables" link:path flex="column" gap="card">
                    <p>
                        By default, a table wider than its parent scrolls sideways and fades at its ends. Use{" "}
                        <k-code>[noscroll]</k-code> to overflow instead.
                    </p>
                    <Demo block>
                        <k-frame style="max-width: 16rem;">
                            <k-table>
                                <k-thead>
                                    <k-tr>
                                        <k-th wrap="nowrap">Name</k-th>
                                        <k-th wrap="nowrap">Team</k-th>
                                        <k-th wrap="nowrap">Role</k-th>
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    <k-tr>
                                        <k-td>Ada Lovelace</k-td>
                                        <k-td>Analytical engines</k-td>
                                        <k-td>Programmer</k-td>
                                    </k-tr>
                                </k-tbody>
                            </k-table>
                        </k-frame>
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection
                events={[
                    {
                        name: "k:before:sort",
                        detail: [
                            {
                                name: "item",
                                description: (
                                    <>
                                        The <k-code safe>{"<k-th>"}</k-code> whose sort is about to change
                                    </>
                                ),
                            },
                            {
                                name: "direction",
                                description: (
                                    <>
                                        <k-code>"ascending"</k-code>, <k-code>"descending"</k-code>, or{" "}
                                        <k-code>null</k-code> (unsorted): the desired sort direction
                                    </>
                                ),
                            },
                        ],
                        cancelEffect: "No header changes its sort",
                        description: "Fires when an item is sorted, before it's state changes",
                    },
                    {
                        name: "k:after:sort",
                        detail: [
                            {
                                name: "item",
                                description: (
                                    <>
                                        The <k-code safe>{"<k-th>"}</k-code> whose sort changed
                                    </>
                                ),
                            },
                            {
                                name: "direction",
                                description: (
                                    <>
                                        <k-code>"ascending"</k-code>, <k-code>"descending"</k-code>, or{" "}
                                        <k-code>null</k-code> (unsorted): the new sort direction
                                    </>
                                ),
                            },
                        ],
                        cancelEffect: "",
                        description: "Fires after the items sort is changed",
                    },
                    {
                        name: "k:trigger:sort",
                        detail: [
                            {
                                name: "item",
                                description: (
                                    <>
                                        A <k-code safe>{"<k-th>"}</k-code>, an extended selector, or an array of either.
                                        The first match found is sorted
                                    </>
                                ),
                            },
                            {
                                name: "direction",
                                description: (
                                    <>
                                        <k-code>"ascending"</k-code>, <k-code>"descending"</k-code>, or{" "}
                                        <k-code>null</k-code> (unsorted): the desired sort direction
                                    </>
                                ),
                            },
                        ],
                        description: (
                            <>
                                Sets the item's <k-code>[sort]</k-code>. No-op if the item already has that sort.
                            </>
                        ),
                    },
                ]}
            />

            <PassiveSection
                behaviors={[
                    {
                        input: (
                            <>
                                A sort button is clicked, or <k-code>k:trigger:sort</k-code> is received
                            </>
                        ),
                        active: (
                            <>
                                Fires <k-code>k:before:sort</k-code>, sets <k-code>[sort]</k-code> on that header and
                                removes it from the others, and fires <k-code>k:after:sort</k-code>
                            </>
                        ),
                        passive: (
                            <>
                                Fires <k-code>k:before:sort</k-code> only
                            </>
                        ),
                    },
                ]}
            />

            <VariablesSection component="table" />
        </Layout>
    );
}
