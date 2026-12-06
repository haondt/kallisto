import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Installation() {
    return (
        <Layout title="Installation" path="/about/installation">
            <h1 class="title">Installation</h1>

            <k-section label="CDN" link indent:desktop flex="column" gap="card">
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`
                        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
                        <!-- Theme (optional) -->
                        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">
                        <script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>
                    `}
                />
            </k-section>

            <k-section label="Bundler" link indent:desktop flex="column" gap="card">
                <k-code-block language="shell" controls="copy" code={`bun add @haondt/kallisto`} />
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        import "@haondt/kallisto/kallisto.css";
                        // Option 1: import all components
                        import "@haondt/kallisto";
                        // Option 2: import individual components
                        import "@haondt/kallisto/button";
                        // Theme (optional)
                        import "@haondt/kallisto/kallisto.ichor.css";
                    `}
                />
            </k-section>
            <k-section label="Stylesheets">
                <p>
                    Only <k-code>kallisto[.min].css</k-code> is required. There are, however, several other optional
                    stylesheets for themeing, utilities, and{" "}
                    <a hx-boost="true" href={url("concepts/lite-components")}>
                        lite components
                    </a>
                    . See{" "}
                    <a hx-boost="true" href={url("styling/stylesheets")}>
                        Stylesheets
                    </a>{" "}
                    for more info.
                </p>
            </k-section>
            <k-section label="Fonts">
                <p>
                    Kallisto looks best with Inter and Source Code Pro, but it does not ship them itself. See{" "}
                    <a hx-boost="true" href={url("styling/fonts")}>
                        Fonts
                    </a>
                    .
                </p>
            </k-section>
            <k-section label="Icons">
                <p>
                    Kallisto ships a handful of icons itself, but in the general case (<ComponentTag component="icon" />
                    ), you will need to supply an icon source. See{" "}
                    <a hx-boost="true" href={url("configuration/providing-icons")}>
                        Providing Icons
                    </a>
                    .
                </p>
            </k-section>
        </Layout>
    );
}
