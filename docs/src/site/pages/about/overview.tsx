import { url } from "../../../config.ts";
import { ComponentTag } from "../../components/component-tag.tsx";
import { Layout } from "../../layout.tsx";

export default function Overview() {
    return (
        <Layout title="Kallisto" path="/about/overview">
            <k-section variant="title" label="Kallisto">
                <p>
                    Web components for server-rendered apps. SSR templates emit <k-code>k-*</k-code> components, and
                    they are upgraded in the browser.
                </p>
            </k-section>

            <k-frame grid="fill-2-collapsible" gap="card">
                <k-code-block
                    language="html"
                    code={`<k-frame template="card" flex="column">
    <p class="title">Hello from Kallisto!</p>
    <k-field label="Email">
        <k-text-control value="hello@kallisto.haondt.dev"></k-text-control>
    </k-field>
    <k-button color="primary">Submit</k-button>
</k-frame>`}
                />
                <k-frame template="card" flex="column">
                    <p class="title">Hello from Kallisto!</p>
                    <k-field label="Email">
                        <k-text-control value="hello@kallisto.haondt.dev" />
                    </k-field>
                    <k-button color="primary">Submit</k-button>
                </k-frame>
            </k-frame>

            <k-section label="Quick start" link indent:desktop flex="column" gap="card">
                <k-section label="Install via CDN">
                    <k-code-block
                        language="html"
                        code={`<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
<!-- Optional, applies a global reset and brings in Kallisto's utility classes -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
<!-- Optional theme -->
<link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">

<script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>`}
                        controls="copy"
                    />
                </k-section>
                <k-section label="Document page" flex="column" gap="line">
                    <p>
                        A <ComponentTag component="page" />
                        -based page with overflowing content. Suitable for document-style sites.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>Kallisto</title>
        <meta name="kallisto-config" data-k-icon="base:https://cdn.haondt.dev/npm/lucide-static/latest/icons/">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/inter/latest/index.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/source-code-pro/latest/index.css">

        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.elements.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">
        <script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>
    </head>
    <body>
        <k-page>
            <k-content id="content" layout="document" maxwidth="l">
                <k-frame padding="card">
                    <k-section variant="title" label="Kallisto">
                        <p>Web components for server-rendered apps.</p>
                    </k-section>
                </k-frame>
            </k-content>
        </k-page>
    </body>
</html>`}
                        controls="copy"
                    />
                </k-section>
                <k-section label="App page" flex="column" gap="line">
                    <p>
                        A <ComponentTag component="page" />
                        -based page with full-screen content. Suitable for application-style sites.
                    </p>
                    <k-code-block
                        language="html"
                        code={`<!DOCTYPE html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <title>Kallisto</title>
        <meta name="kallisto-config" data-k-icon="base:https://cdn.haondt.dev/npm/lucide-static/latest/icons/">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/inter/latest/index.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@fontsource-variable/source-code-pro/latest/index.css">

        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.utils.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.elements.min.css">
        <link rel="stylesheet" href="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.ichor.min.css">
        <script src="https://cdn.haondt.dev/npm/@haondt/kallisto/latest/dist/kallisto.min.js" defer></script>
    </head>
    <body>
        <k-page flow="fill">
            <k-content id="content-container" layout="hero"  maxwidth="full">
                <k-frame align="center" id="content" flex="column" gap="line">
                    <h1 class="title">Kallisto</h1>
                    <p>Web components for server-rendered apps.</p>
                </k-frame>
            </k-content>
        </k-page>
    </body>
</html>`}
                        controls="copy"
                    />
                </k-section>
            </k-section>

            <k-section label="Next steps" link indent:desktop flex="column" gap="card">
                <ul class="list">
                    <li>
                        <a hx-boost="true" href={url("about/installation")}>
                            Installation
                        </a>
                        : detailed instructions.
                    </li>
                    <li>
                        <a hx-boost="true" href={url("styling/stylesheets")}>
                            Stylesheets
                        </a>
                        : Styling features.
                    </li>
                    <li>
                        <a hx-boost="true" href={url("concepts/components")}>
                            Components
                        </a>
                        : Start building.
                    </li>
                </ul>
            </k-section>
        </Layout>
    );
}
