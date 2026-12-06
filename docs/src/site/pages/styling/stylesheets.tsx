import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function Stylesheets() {
    return (
        <Layout title="Stylesheets" path="/styling/stylesheets">
            <h1 class="title">Stylesheets</h1>

            <k-section flex="column" gap="card">
                <p>
                    <k-code>kallisto.css</k-code> is required.
                </p>
                <k-table variant="table" maxwidth="shrink">
                    <k-thead>
                        <k-tr>
                            <k-th>File</k-th>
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
                            <k-td>
                                Global reset +{" "}
                                <a hx-boost="true" href={url("helpers/utilities")}>
                                    utility classes
                                </a>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>kallisto.elements.css</k-code>
                            </k-td>
                            <k-td>Styles for plain HTML elements that will leverage Kallisto tokens</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>kallisto.lite.css</k-code>
                            </k-td>
                            <k-td>
                                The styles of every{" "}
                                <a hx-boost="true" href={url("concepts/lite-components")}>
                                    lite component
                                </a>
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code safe>kallisto.lite-{"<component>"}.css</k-code>
                            </k-td>
                            <k-td>The styles of a given lite component</k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code>kallisto.extras.css</k-code>
                            </k-td>
                            <k-td>
                                All stylesheets besides <k-code>kallisto.css</k-code> and themes.
                            </k-td>
                        </k-tr>
                        <k-tr>
                            <k-td>
                                <k-code safe>kallisto.{"<theme>"}.css</k-code>
                            </k-td>
                            <k-td>
                                A theme. See{" "}
                                <a hx-boost="true" href={url("styling/themes")}>
                                    Themes
                                </a>
                                .
                            </k-td>
                        </k-tr>
                    </k-tbody>
                </k-table>
            </k-section>
        </Layout>
    );
}
