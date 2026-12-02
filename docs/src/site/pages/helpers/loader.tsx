import { Layout } from "../../layout.tsx";

export default function Loader() {
    return (
        <Layout title="Loader" path="/helpers/loader">
            <k-section variant="title" label="Loader">
                <p>
                    On first load, most components are hidden until either they are upgraded and rendered, or a 2-second
                    timeout elapses. Alternatively, Kallisto ships with a loader script that can be used to show
                    components with minimal styling before they are upgraded.
                </p>
            </k-section>

            <k-section label="CDN" link indent:desktop flex="column" gap="card">
                <p>
                    <k-code>kallisto.loader.min.js</k-code> waits for the first paint, then loads{" "}
                    <k-code>kallisto.min.js</k-code> from the same path prefix.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`
                        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
                        <link rel="preload" as="script" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js">

                        <script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.loader.min.js" defer></script>
                    `}
                />
                <p>
                    A <k-code>[rel="preload"]</k-code> link can be used to start the download while the page is still
                    being parsed.
                </p>
            </k-section>

            <k-section label="Bundler" link indent:desktop flex="column" gap="card">
                <p>
                    The loader can also target a custom bundle, by replacing <k-code>[data-k-src]</k-code>. By default
                    it will load as an ES module, with <k-code>[data-k-type="classic"]</k-code> it will load as a
                    classic script.
                </p>
                <k-code-block
                    language="html"
                    controls="copy"
                    code={`
                        <link rel="modulepreload" href="/assets/app.js" />
                        <script src="/assets/kallisto.loader.min.js" data-k-src="/assets/app.js" defer></script>
                    `}
                />
            </k-section>
        </Layout>
    );
}
