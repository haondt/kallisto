import { kallistoCdn, kallistoPackage } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function CodeLanguages() {
    return (
        <Layout title="Code languages" path="/configuration/code-languages">
            <k-section variant="title" label="Code languages">
                <p>
                    <ComponentTag component="code-block" /> and <ComponentTag component="code" /> highlight code with{" "}
                    <a href="https://prismjs.com/">Prism</a>.
                </p>
            </k-section>

            <k-section label="Built in" link indent:desktop flex="column" gap="card">
                <p>The following languages are shipped with Kallisto:</p>
                <k-lite-frame grid="fill-3" gap="line">
                    {[
                        "markup",
                        "html",
                        "xml",
                        "svg",
                        "mathml",
                        "ssml",
                        "atom",
                        "rss",
                        "css",
                        "javascript",
                        "js",
                        "clike",
                        "plain",
                        "plaintext",
                        "text",
                        "txt",
                    ].map((q) => (
                        <k-code>{q}</k-code>
                    ))}
                </k-lite-frame>
            </k-section>

            <k-section label="Additional languages" link indent:desktop flex="column" gap="card">
                <p>
                    Kallisto providers wrappers for all of Prism's languages, and the names match{" "}
                    <a href="https://prismjs.com/#supported-languages">Prism's supported languages</a>.
                </p>
                <k-tabbed-layout>
                    <k-tab name="cdn" active>
                        CDN
                    </k-tab>
                    <k-tab name="bundler">Bundler</k-tab>
                    <k-frame slot="cdn" flex="column" gap="card">
                        <p>
                            Wrappers are provided at <k-code safe>{"dist/code/languages/<language>.min.js"}</k-code>.
                            They must be added <em class="italic">after</em> <k-code>kallisto.min.js</k-code>.
                        </p>
                        <k-code-block
                            language="html"
                            controls="copy"
                            code={`
                                <script src="${kallistoCdn}/kallisto.min.js" defer></script>
                                <script src="${kallistoCdn}/code/languages/python.min.js" defer></script>
                            `}
                        />
                    </k-frame>
                    <k-frame slot="bundler" flex="column" gap="card">
                        <p>
                            Wrappers are provided at <k-code safe>{"code/languages/<language>"}</k-code>.
                        </p>
                        <k-code-block
                            language="javascript"
                            controls="copy"
                            code={`
                                import "${kallistoPackage}/code/languages/python";
                            `}
                        />
                    </k-frame>
                </k-tabbed-layout>
            </k-section>
        </Layout>
    );
}
