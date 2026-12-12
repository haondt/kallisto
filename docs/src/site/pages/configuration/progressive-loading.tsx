import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

export default function ProgressiveLoading() {
    return (
        <Layout title="Progressive loading" path="/configuration/progressive-loading">
            <k-section variant="title" label="Progressive loading">
                <p>
                    Upgrade components in batches, and yield render frames as they become ready. This lowers FCP and
                    time-to-interaction at the cost of greater CLS and a higher total load time.
                </p>
            </k-section>

            <k-section label="Configuration" link indent:desktop flex="column" gap="card">
                <p>
                    Progressive loading is off by default, and can be enabled as described in the{" "}
                    <a hx-boost="true" href={url("configuration/options")}>
                        Configuration options
                    </a>
                    . The simplest example is just adding it to the configuration <k-code safe>{"<meta>"}</k-code>{" "}
                    element:
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`<meta name="kallisto-config" data-k-progressive>`}
                />
            </k-section>

            <k-section label="When you should use progressive loading" link indent:desktop flex="column" gap="card">
                <ul class="list">
                    <li>
                        Pages with many components, such as long lists, tables or card grids, where upgrading everything
                        at once blocks the first paint.
                    </li>
                    <li>
                        Pages where seeing and using the top of the page early matters more than the whole page
                        finishing sooner.
                    </li>
                    <li>Pages that can tolerate content appearing in stages.</li>
                </ul>
            </k-section>

            <k-section label="When you shouldn't use progressive loading" link indent:desktop flex="column" gap="card">
                <ul class="list">
                    <li>
                        Pages with few components. The per-frame overhead outweighs the benefit, and total load time is
                        higher.
                    </li>
                    <li>
                        Pages where layout shift matters. Elements are hidden until they render, so content below them
                        moves as they appear, and CLS goes up.
                    </li>
                    <li>
                        Pages where all content must be ready at once. Script that works with a component has to{" "}
                        <a hx-boost="true" href="#waiting-for-progressive-loading-to-finish">
                            wait for it
                        </a>
                        .
                    </li>
                </ul>
            </k-section>

            <k-section label="Waiting for progressive loading to finish" link indent:desktop flex="column" gap="card">
                <p>
                    Once an element is upgraded, it will gain <k-code>:state(ready)</k-code> and fire{" "}
                    <a hx-boost="true" href={url("concepts/events/#readiness")}>
                        <k-code>k:after:ready</k-code>
                    </a>
                    . These can be used together to await a component's upgrade.
                </p>
                <k-code-block
                    language="javascript"
                    controls="copy"
                    code={`
                        const dialog = document.querySelector("k-dialog");
                        if (!dialog.matches(":state(ready)")) {
                            await new Promise((resolve) => dialog.addEventListener("k:after:ready", resolve, { once: true }));
                        }
                    `}
                />
            </k-section>
        </Layout>
    );
}
