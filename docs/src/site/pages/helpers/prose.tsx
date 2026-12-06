import { url } from "../../../config.ts";
import { Demo } from "../../components/demo.tsx";
import { Layout } from "../../layout.tsx";

export default function Prose() {
    return (
        <Layout title="Prose" path="/helpers/prose">
            <k-section variant="title" label="Prose">
                <p>
                    <k-code>.prose</k-code> is a{" "}
                    <a hx-boost="true" href={url("helpers/utilities")}>
                        utility class
                    </a>{" "}
                    that styles plain HTML elements.
                </p>
            </k-section>

            <k-section label="Example" link indent:desktop flex="column" gap="card">
                <Demo block>
                    <div class="prose">
                        <h1>A heading</h1>
                        <p>
                            A paragraph with <em>emphasis</em>, <strong>strong text</strong>, an{" "}
                            <a href="#">example link</a> and <code>code</code>.
                        </p>
                        <h2>A subheading</h2>
                        <ul>
                            <li>One</li>
                            <li>Two</li>
                        </ul>
                        <blockquote>A quote.</blockquote>
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr>
                                    <td>One</td>
                                    <td>1</td>
                                </tr>
                            </tbody>
                        </table>
                        <pre>const total = 1 + 2;</pre>
                    </div>
                </Demo>
            </k-section>

            <k-section label="Variables" link indent:desktop flex="column" gap="card">
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Variable</k-th>
                            <k-th grow>Default</k-th>
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        <k-tr>
                            <k-td>
                                <k-code>--k-prose-block-spacing</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-card-spacing</k-code>, between blocks
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-prose-section-spacing</k-code>
                            </k-td>
                            <k-td>
                                <k-code>--k-panel-spacing</k-code>, above an <k-code>h2</k-code>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>--k-prose-blockquote-border-width</k-code>
                            </k-td>
                            <k-td>
                                <k-code>1px</k-code>
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>
        </Layout>
    );
}
