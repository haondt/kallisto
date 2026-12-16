import { url } from "../../../config.ts";
import { ApiSection } from "../../components/api-section.tsx";
import { ANY_VALUE, AttributesSection, EMPTY_VALUE } from "../../components/attributes-section.tsx";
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

export default function CodeBlock() {
    return (
        <Layout title="k-code-block" path="/components/code-block">
            <ComponentTitle component="code-block" />

            <Demo block>
                <k-code-block language="javascript" controls="copy">
                    const greeting = "hello world";
                </k-code-block>
            </Demo>

            <ImportSection component="code-block" />
            <AttributesSection
                attributes={[
                    {
                        name: "language",
                        values: [ANY_VALUE],
                        default: EMPTY_VALUE,
                        description: (
                            <>
                                The language to use for syntax highlighting, see{" "}
                                <a hx-boost="true" href={url("configuration/code-languages")}>
                                    Code languages
                                </a>
                                .
                            </>
                        ),
                    },
                    {
                        name: "code",
                        values: [ANY_VALUE],
                        description: "The body of the code block, which overrides the default slot content",
                    },
                    { name: "linenumbers", description: "Show line numbers" },
                    {
                        name: "controls",
                        values: ["copy", "wrap"],
                        default: EMPTY_VALUE,
                        description: "Whitespace-delimited list of controls to show",
                    },
                    {
                        name: "label",
                        values: [ANY_VALUE],
                        default: EMPTY_VALUE,
                        description: "Adds a label at the top of the block",
                    },
                    {
                        name: "label:filename",
                        values: [ANY_VALUE],
                        default: EMPTY_VALUE,
                        description: "Adds a label at the top of the block, styled as a file name",
                    },
                    {
                        name: "trim",
                        values: [ANY_VALUE],
                        defaultText: "Whitespace",
                        description: "Remove characters from the start and end of the content",
                    },
                    {
                        name: "trim:start",
                        values: [ANY_VALUE],
                        description: "Remove characters from the start of the content",
                    },
                    {
                        name: "trim:end",
                        values: [ANY_VALUE],
                        description: "Remove characters from the end of the content",
                    },
                    {
                        name: "trim:margin",
                        values: [ANY_VALUE],
                        defaultText: "Spaces and tabs",
                        description: "Remove characters from the start of every line",
                    },
                    { name: "trim:none", description: "Disables trimming" },
                    { name: "trim:start:none", description: "Disables start trimming" },
                    { name: "trim:end:none", description: "Disables end trimming" },
                    {
                        name: "trim:margin:none",
                        description: "Disables margin trimming",
                    },
                    {
                        name: "wrap",
                        values: ["wrap", "nowrap"],
                        default: "nowrap",
                        description: "Wrap long lines",
                    },
                ]}
            />

            <SlotsSection
                slots={[
                    {
                        description: <>The block content</>,
                    },
                    { name: "label", description: "Rich label content, which overrides the attribute" },
                ]}
            />

            <PartsSection
                parts={[
                    { name: "box", description: "The block" },
                    { name: "header", description: "The bar above the code, when there is a label" },
                    { name: "label", description: "The label" },
                    { name: "controls", description: "The row of buttons" },
                    { name: "pre", description: "The scrolling code" },
                ]}
            />

            <UsageSection>
                <k-section label="Labels" link:path flex="column" gap="card">
                    <p>Adds a header label to the code block.</p>
                    <Demo block>
                        <k-code-block language="html" label="Markup" controls="copy" code={`<p>Hello, world</p>`} />
                        <k-code-block
                            language="javascript"
                            label:filename="greeting.js"
                            controls="copy"
                            code={`const greeting = "Hello, world";`}
                        />
                    </Demo>
                </k-section>

                <k-section label="Line numbers" link:path flex="column" gap="card">
                    <Demo block>
                        <k-code-block
                            language="javascript"
                            linenumbers
                            code={`
                                const greeting = "Hello, world";
                                console.log(greeting);
                            `}
                        />
                    </Demo>
                </k-section>

                <k-section label="Trimming" link:path flex="column" gap="card">
                    <p>
                        The <k-code>trim*</k-code> attributes can be used to remove whitespace from the code block
                        content, to make it easier to format your markup.
                    </p>
                    <Demo block>
                        <k-code-block
                            language="javascript"
                            trim:none
                            code={`
                                if (ready) {
                                    start();
                                }
                            `}
                        />
                        <k-code-block
                            language="javascript"
                            code={`
                                if (ready) {
                                    start();
                                }
                            `}
                        />
                    </Demo>
                </k-section>
            </UsageSection>

            <EventsSection events={[]} />

            <PassiveSection behaviors={[]} />

            <ApiSection>
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th>Properties</k-th>
                            <k-th></k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>source</k-code>
                            </k-td>
                            <k-td>The code as shown, after trimming. Read only.</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </ApiSection>

            <VariablesSection component="code-block" />
        </Layout>
    );
}
