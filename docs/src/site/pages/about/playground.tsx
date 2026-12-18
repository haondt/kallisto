import { getAssetUrl } from "../../../config.ts";
import {
    getPlaygroundThemeFileName,
    PLAYGROUND_DEFAULT_THEME,
    PLAYGROUND_DEVICE_SCOPE_ID,
    PLAYGROUND_IDS,
    PLAYGROUND_THEME_LINK_ID,
    PLAYGROUND_THEMES,
} from "../../../playground.ts";
import { Layout } from "../../layout.tsx";

const DEFAULT_MARKUP = `<k-section class="p-card" label="Newsletter signup" indent:desktop flex="column" gap="card">
  <k-field label="Name" description="4-16 characters.">
    <k-text-control placeholder="Name" minLength="4" maxLength="16"></k-text-control>
  </k-field>
  <k-field label="Email" description="Please enter a valid email address.">
    <k-text-control placeholder="you@example.com" type="email"></k-text-control>
  </k-field>
  <k-button color="primary">Register</k-button>
</k-section>`;

const DEVICES = [
    { text: "Desktop", device: "desktop" },
    { text: "Mobile", device: "mobile" },
] as const;

const PREVIEW_DOCUMENT = `<!doctype html>
<html>
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="kallisto-config" data-k-icon="base=https://cdn.haondt.dev/npm/lucide-static/latest/icons/" />
        <link rel="stylesheet" href="${getAssetUrl("kallisto.min.css")}" />
        <link rel="stylesheet" href="${getAssetUrl("kallisto.extras.min.css")}" />
        <link id="${PLAYGROUND_THEME_LINK_ID}" rel="stylesheet" href="${getAssetUrl(getPlaygroundThemeFileName(PLAYGROUND_DEFAULT_THEME))}" />
        <script src="${getAssetUrl("kallisto.min.js")}" defer></script>
    </head>
    <body>
        <k-device id="${PLAYGROUND_DEVICE_SCOPE_ID}" value="${DEVICES[0].device}"></k-device>
    </body>
</html>`;

export default function Playground() {
    return (
        <Layout title="Playground" path="/about/playground" fill>
            <h1 class="title">Playground</h1>

            <style>{`
                #${PLAYGROUND_IDS.playgroundMarkup}::part(textarea) {
                    min-height: 12rem;
                    resize: none;
                    text-wrap: nowrap;
                }
            `}</style>

            <k-frame grid="fill-2-collapsible" gap="card" class="height-full">
                <k-textarea-control
                    class="monospace"
                    id={PLAYGROUND_IDS.playgroundMarkup}
                    value={DEFAULT_MARKUP}
                ></k-textarea-control>

                <k-frame class="overflow-hidden" flex="column" template="card" gap="none" padding="none">
                    <k-frame padding="card">
                        <k-section
                            collapsible
                            collapsed
                            label="Configure preview"
                            padding="card"
                            flex="row-wrap"
                            gap="card"
                        >
                            <k-field label="Theme">
                                <k-select-control id={PLAYGROUND_IDS.playgroundTheme}>
                                    {PLAYGROUND_THEMES.map((theme) => (
                                        <option
                                            value={getAssetUrl(getPlaygroundThemeFileName(theme))}
                                            selected={theme === PLAYGROUND_DEFAULT_THEME}
                                        >
                                            {theme}
                                        </option>
                                    ))}
                                </k-select-control>
                            </k-field>
                            <k-field label="Device">
                                <k-select-control id={PLAYGROUND_IDS.playgroundDevice}>
                                    {DEVICES.map(({ text, device }) => (
                                        <option value={device} selected={device === DEVICES[0].device}>
                                            {text}
                                        </option>
                                    ))}
                                </k-select-control>
                            </k-field>
                        </k-section>
                    </k-frame>
                    <k-hr></k-hr>
                    <iframe
                        class="flex-grow-1"
                        id={PLAYGROUND_IDS.playgroundPreview}
                        title="Preview"
                        srcdoc={PREVIEW_DOCUMENT}
                        style="width: 100%; max-width: 100%; border: 0"
                    ></iframe>
                </k-frame>
            </k-frame>
        </Layout>
    );
}
