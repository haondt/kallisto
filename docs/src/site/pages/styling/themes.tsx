import { readFileSync } from "node:fs";
import { getAssetUrl } from "../../../config.ts";
import { getPlaygroundThemeFileName, PLAYGROUND_THEMES } from "../../../playground.ts";
import { Layout } from "../../layout.tsx";

const PREVIEW_HEIGHT = "23rem";
const THEME_STYLES_DIRECTORY = new URL("../../../../../src/styles/", import.meta.url);

const SAMPLE = `<p class="title">A title</p>
<k-buttons wrap="nowrap" justify="start">
  <k-button color="primary">Primary</k-button>
  <k-button color="accent">Accent</k-button>
  <k-button color="secret">Secret</k-button>
  <k-button color="danger">Danger</k-button>
  <k-button color="success">Success</k-button>
  <k-button variant="border">Border</k-button>
</k-buttons>
<k-chips>
  <k-chip label="status" color="primary">in progress</k-chip>
  <k-chip color="text-weak">weak</k-chip>
</k-chips>
<p>Some text with <a href="#">a link</a> and <k-code>inline code</k-code>.</p>
<k-field label="Email"><k-text-control placeholder="you@example.com"></k-text-control></k-field>
<k-code-block language="javascript">const greet = (name) => \`Hello, \${name}!\`; // 42</k-code-block>`;

function buildThemePreviewDocument(theme: (typeof PLAYGROUND_THEMES)[number]) {
    return `<!doctype html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="stylesheet" href="${getAssetUrl("kallisto.min.css")}" />
        <link rel="stylesheet" href="${getAssetUrl("kallisto.extras.min.css")}" />
        <link rel="stylesheet" href="${getAssetUrl(getPlaygroundThemeFileName(theme))}" />
        <script src="${getAssetUrl("kallisto.min.js")}" defer></script>
    </head>
    <body style="overflow: hidden;">
        <k-frame flex="column" gap="card" padding="card">${SAMPLE}</k-frame>
    </body>
</html>`;
}

function readThemeStyles(theme: (typeof PLAYGROUND_THEMES)[number]) {
    return readFileSync(new URL(`kallisto.${theme}.css`, THEME_STYLES_DIRECTORY), "utf8").trim();
}

export default function Themes() {
    return (
        <Layout title="Themes" path="/styling/themes">
            <k-section variant="title" label="Themes">
                <p>
                    Each theme is a single css document, <k-code safe>{"kallisto.<theme>.css"}</k-code>. Must be loaded
                    after <k-code>kallisto.css</k-code>.
                </p>
            </k-section>

            <k-lite-frame flex="column" gap="card">
                {PLAYGROUND_THEMES.map((theme) => (
                    <k-section label={theme} link>
                        <k-lite-frame class="overflow-hidden" border="card" radius="card">
                            <iframe
                                title={`${theme} theme`}
                                srcdoc={buildThemePreviewDocument(theme)}
                                class="width-full border-bottom"
                                style={`height: ${PREVIEW_HEIGHT};`}
                            ></iframe>
                            <k-lite-frame padding="card">
                                <k-section label={`kallisto.${theme}.css`} collapsible collapsed>
                                    <k-code-block language="css" code={readThemeStyles(theme)}></k-code-block>
                                </k-section>
                            </k-lite-frame>
                        </k-lite-frame>
                    </k-section>
                ))}
            </k-lite-frame>
        </Layout>
    );
}
