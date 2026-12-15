import { kallistoPackage, url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function LiteComponents() {
    return (
        <Layout title="Lite components" path="/concepts/lite-components">
            <k-section variant="title" label="Lite components">
                <p>CSS-only versions of components.</p>
            </k-section>

            <k-section flex="column" gap="card">
                <p>
                    A lite component is a <k-code safe>{"<k-lite-*>"}</k-code> element that has no JavaScript. It
                    implements some subset of the features of its "full" equivalent component through CSS exclusively.
                    Its differences are listed under "Lite component" on the component's page.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`<k-lite-frame flex="responsive" device="mobile" gap="card">...</k-lite-frame>`}
                />
            </k-section>
            <k-section label="Usage" flex="column" gap="card">
                <p>To use a lite component, include its stylesheet</p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`import "${kallistoPackage}/kallisto.lite-frame.css";`}
                />
                <p>
                    Alternatively, <k-code>kallisto.lite.css</k-code> bundles all the lite components. See{" "}
                    <a hx-boost="true" href={url("styling/stylesheets")}>
                        Stylesheets
                    </a>
                    .
                </p>
            </k-section>
            <k-section label="Limitations">
                <p>
                    Since lite components have no JavaScript, they cannot make full use of Kallisto's{" "}
                    <a hx-boost="true" href={url("styling/breakpoints")}>
                        <k-code>[device]</k-code> machinery
                    </a>
                    . Namely, lite components cannot follow <k-code>[device:inherited]</k-code> or{" "}
                    <ComponentTag component="device" />.
                </p>
            </k-section>
        </Layout>
    );
}
