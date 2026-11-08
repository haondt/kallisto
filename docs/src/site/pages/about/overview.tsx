import { Layout } from "../../layout.tsx";

const quickStart = `<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
<!-- Optional, applies a global reset and brings in Kallistos utility classes -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
<!-- Optional theme -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">

<script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>`;

const snippet = `<k-frame template="card" flex="column">
    <p class="title">Hello from Kallisto!</p>
    <k-field label="Email">
        <k-text-control value="hello@kallisto.haondt.dev"></k-text-control>
    </k-field>
    <k-button color="primary">Submit</k-button>
</k-frame>`;

const starterPage = `<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Kallisto</title>
        <meta name="k-icon-base" content="https://cdn.haondt.dev/lucide-static/latest/icons/">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">
        <script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>
    </head>
    <body>
        <k-content layout="stretch" maxwidth="l">
            <k-page>
                <k-content layout="hero"  maxwidth="full">
                    <k-frame align="center" id="content" flex="column">
                        <k-section variant="title" label="Kallisto">
                            <p>Web components for server-rendered apps.</p>
                        </k-section>
                    </k-frame>
                </k-content>
            </k-page>
        </k-content>
    </body>
</html>`;

export default function Overview() {
    return (
        <Layout title="Kallisto" path="/about/overview">
            <k-frame flex="column" gap="card" padding="card">
                <k-section variant="title" label="Kallisto">
                    <p>
                        Web components for server-rendered apps. SSR templates emit <k-code>k-*</k-code> components, and
                        they are upgraded in the browser.
                    </p>
                </k-section>

                <k-frame grid="fill-2-collapsible" gap="card">
                    <k-code-block language="html" code={snippet} />
                    <k-frame template="card" flex="column">
                        <p class="title">Hello from Kallisto!</p>
                        <k-field label="Email">
                            <k-text-control value="hello@kallisto.haondt.dev" />
                        </k-field>
                        <k-button color="primary">Submit</k-button>
                    </k-frame>
                </k-frame>

                <k-section label="Quick start" indent>
                    <k-frame flex="column" gap="card">
                        <k-section label="Install via cdn">
                            <k-code-block language="html" code={quickStart} controls="copy" />
                        </k-section>
                        <k-section label="Starter page">
                            <k-code-block language="html" code={starterPage} controls="copy" />
                        </k-section>
                    </k-frame>
                </k-section>
            </k-frame>
        </Layout>
    );
}
