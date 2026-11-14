import { Layout } from "../../layout.tsx";

export default function Installation() {
    return (
        <Layout title="Installation" path="/about/installation">
            <k-frame flex="column" gap="panel" padding="card">
                <h1 class="title">Installation</h1>

                <k-section label="CDN" link indent:desktop flex="column" gap="card">
                    <k-code-block
                        language="html"
                        controls="copy"
                        code={`<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
<!-- Optional reset + style utilities -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
<!-- Optional theme -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">

<script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>`}
                    />
                    <p><k-code>kallisto.min.js</k-code> registers all components, so nothing else is needed.</p>
                </k-section>

                <k-section label="Bundler" link indent:desktop flex="column" gap="card">
                    <k-code-block language="shell" controls="copy" code={`bun add @haondt/kallisto`} />
                    <k-code-block
                        language="javascript"
                        controls="copy"
                        code={`import "@haondt/kallisto/kallisto.css";
// Option 1: import individual components
import "@haondt/kallisto/button";
// Option 2: import all components
import "@haondt/kallisto";
// Optional reset + style utilities
import "@haondt/kallisto/kallisto.utils.css";
// Optional theme
import "@haondt/kallisto/kallisto.ichor.css";
`}
                    />
                </k-section>

                <k-section label="Stylesheets" link indent:desktop flex="column" gap="card">
                    <p>
                        Both ways of installing use the same stylesheets. <k-code>kallisto.css</k-code> is
                        required.
                    </p>
                    <k-table variant="table" maxwidth="shrink">
                        <k-thead>
                            <k-tr>
                                <k-th>Stylesheet</k-th>
                                <k-th>Contents</k-th>
                            </k-tr>
                        </k-thead>
                        <k-tbody>
                            <k-tr>
                                <k-td>
                                    <k-code>kallisto.css</k-code>
                                </k-td>
                                <k-td>Component tokens</k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>kallisto.utils.css</k-code>
                                </k-td>
                                <k-td>Global reset + utility classes</k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>kallisto.elements.css</k-code>
                                </k-td>
                                <k-td>Styles for plain HTML elements that will leverage Kallisto tokens</k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code>kallisto.extras.css</k-code>
                                </k-td>
                                <k-td>All stylesheets besides <k-code>kallisto.css</k-code></k-td>
                            </k-tr>
                            <k-tr>
                                <k-td>
                                    <k-code safe>kallisto.{"<theme>"}.css</k-code>
                                </k-td>
                                <k-td>
                                    A theme. See <a href="/css/themes">Themes</a>.
                                </k-td>
                            </k-tr>
                        </k-tbody>
                    </k-table>
                </k-section>
            </k-frame>
        </Layout>
    );
}
