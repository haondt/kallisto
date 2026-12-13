import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Options() {
    return (
        <Layout title="Configuration options" path="/configuration/options">
            <k-section variant="title" label="Configuration options">
                <p>Application-wide configuration options for Kallisto.</p>
            </k-section>

            <k-section label="Supplying configuration" link indent:desktop flex="column" gap="card">
                <p>
                    Configuration is broken up into groups, with each group taking a list of options. There are two
                    methods for supplying configuration: in markup or from a script.
                </p>
                <p>
                    For markup, configuration is done through a <k-code safe>{'<meta name="kallisto-config">'}</k-code>{" "}
                    element in the <k-code safe>{"<head>"}</k-code>, with an attribute for each configuration group. The
                    attribute's value is a whitespace-delimited list of <k-code>key=value</k-code> pairs for each
                    option. The keys are all lowercase.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`
                        <meta name="kallisto-config"
                            data-k-progressive="
                                minblocklimit=16ms
                                unreadystyle=content-visibility
                                order=document
                            "
                            data-k-icon="base=https://example.com/icons/"
                        >
                    `}
                />

                <p>
                    For scripts, call <k-code>configure</k-code> from <k-code>kallisto/config</k-code> with an object
                    that has a key for each group. The option keys are camel cased. A call replaces the markup
                    configuration and any earlier call, so a group left out is not configured.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        import { configure } from "kallisto/config";

                        configure({
                            progressive: {
                                minBlockLimit: "16ms",
                                unreadyStyle: "content-visibility",
                                order: "document",
                            },
                            icon: { base: "https://example.com/icons/" },
                        });
                    `}
                />
                <p>
                    Imports run before the rest of a file, so put the call in its own module and import it before the
                    main module.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        import "./kallisto-config.js"; // contains the above
                        import "kallisto"; // defines all the elements, so config must be registered earlier
                    `}
                />
            </k-section>

            <k-section label="Options" link indent:desktop flex="column" gap="card">
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Group</k-th>
                            <k-th wrap="nowrap">Option</k-th>
                            <k-th wrap="nowrap">Default</k-th>
                            <k-th wrap="nowrap">Values</k-th>
                            <k-th grow>Description</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td rowspan="2">
                                <a hx-boost="true" href={url("components/icon")}>
                                    Icon
                                </a>
                            </k-td>
                            <k-td>
                                <k-code>base</k-code>
                            </k-td>
                            <k-td></k-td>
                            <k-td>A URL</k-td>
                            <k-td>
                                Where to fetch icons from for <ComponentTag component="icon" />. See{" "}
                                <a hx-boost="true" href={url("configuration/providing-icons")}>
                                    Providing icons
                                </a>
                                .
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>namedBases</k-code>
                            </k-td>
                            <k-td></k-td>
                            <k-td>A map of names to URLs</k-td>
                            <k-td>
                                Where to fetch icons named <k-code>prefix:name</k-code> from. In markup, each
                                one is a <k-code>namedbases:prefix=url</k-code> pair. See{" "}
                                <a hx-boost="true" href={url("configuration/providing-icons")}>
                                    Providing icons
                                </a>
                                .
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="8">
                                <a hx-boost="true" href={url("configuration/progressive-loading")}>
                                    Progressive loading
                                </a>
                            </k-td>
                            <k-td>
                                <k-code>minBlockLimit</k-code>
                            </k-td>
                            <k-td>
                                <k-code>16ms</k-code>
                            </k-td>
                            <k-td>
                                A{" "}
                                <a hx-boost="true" href={url("concepts/timespans")}>
                                    timespan
                                </a>
                            </k-td>
                            <k-td>
                                Max time that may be spent upgrading elements before allowing the browser to render a
                                frame.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>maxBlockLimit</k-code>
                            </k-td>
                            <k-td>
                                <k-code>100ms</k-code>
                            </k-td>
                            <k-td>
                                A{" "}
                                <a hx-boost="true" href={url("concepts/timespans")}>
                                    timespan
                                </a>
                            </k-td>
                            <k-td>
                                If the frame render takes longer than <k-code>minBlockLimit</k-code>, the next block
                                limit will be increased to match the frame render duration, up to this value.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="2">
                                <k-code>unreadyStyle</k-code>
                            </k-td>
                            <k-td rowspan="2">
                                <k-code>content-visibility</k-code>
                            </k-td>
                            <k-td>
                                <k-code>content-visibility</k-code>
                            </k-td>
                            <k-td>Hides an element until it renders, and skips laying out its contents.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>visibility</k-code>
                            </k-td>
                            <k-td>Hides an element until it renders, but still lays out its contents.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="2">
                                <k-code>during</k-code>
                            </k-td>
                            <k-td rowspan="2">
                                <k-code>always</k-code>
                            </k-td>
                            <k-td>
                                <k-code>always</k-code>
                            </k-td>
                            <k-td>Elements added after the page has loaded render progressively too.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>load</k-code>
                            </k-td>
                            <k-td>Only the elements of the page's first load render progressively.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td rowspan="2">
                                <k-code>order</k-code>
                            </k-td>
                            <k-td rowspan="2">
                                <k-code>document</k-code>
                            </k-td>
                            <k-td>
                                <k-code>document</k-code>
                            </k-td>
                            <k-td>Render elements in document order.</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>breadth</k-code>
                            </k-td>
                            <k-td>Render elements in breadth-first order.</k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>
        </Layout>
    );
}
