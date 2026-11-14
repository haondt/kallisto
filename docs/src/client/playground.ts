// Renders the markup in the playground's textarea inside its preview iframe, under the chosen theme and device. The page
// gives the iframe its document and gives each theme option the URL of its stylesheet as the value.
//
// Every listener is on the document, so it keeps working for a playground that htmx swaps in after this script ran.
import { PLAYGROUND_DEVICE_SCOPE_ID, PLAYGROUND_IDS, PLAYGROUND_THEME_LINK_ID } from "../playground.ts";

const MARKUP_RENDER_DELAY_MS = 150;

type Control = HTMLElement & { value: string };
type PlaygroundId = (typeof PLAYGROUND_IDS)[keyof typeof PLAYGROUND_IDS];

function isPlaygroundElement(target: EventTarget | null, id: PlaygroundId) {
    return target instanceof Element && target.id === id;
}

function findPreview() {
    return document.getElementById(PLAYGROUND_IDS.playgroundPreview) as HTMLIFrameElement | null;
}

function findPreviewThemeLink() {
    return findPreview()?.contentDocument?.getElementById(PLAYGROUND_THEME_LINK_ID);
}

function findPreviewDeviceScope() {
    return findPreview()?.contentDocument?.getElementById(PLAYGROUND_DEVICE_SCOPE_ID);
}

function readControlValue(id: PlaygroundId) {
    return (document.getElementById(id) as Control | null)?.value;
}

// The device scope is in the preview's document only once the iframe has loaded it, so nothing renders into the blank one before.
function renderMarkup() {
    const deviceScope = findPreviewDeviceScope();
    const markup = readControlValue(PLAYGROUND_IDS.playgroundMarkup);
    if (deviceScope && markup != null) deviceScope.innerHTML = markup;
}

// A control that hasn't upgraded or rendered yet has no value, and the page already gives the iframe the default.
function applyTheme() {
    const theme = readControlValue(PLAYGROUND_IDS.playgroundTheme);
    if (theme) findPreviewThemeLink()?.setAttribute("href", theme);
}

function applyDevice() {
    const device = readControlValue(PLAYGROUND_IDS.playgroundDevice);
    if (device) findPreviewDeviceScope()?.setAttribute("value", device);
}

function syncPreview() {
    renderMarkup();
    applyTheme();
    applyDevice();
}

let markupRenderTimer: ReturnType<typeof setTimeout> | undefined;

document.addEventListener("input", (e) => {
    if (!isPlaygroundElement(e.target, PLAYGROUND_IDS.playgroundMarkup)) return;
    clearTimeout(markupRenderTimer);
    markupRenderTimer = setTimeout(renderMarkup, MARKUP_RENDER_DELAY_MS);
});

document.addEventListener("change", (e) => {
    if (isPlaygroundElement(e.target, PLAYGROUND_IDS.playgroundTheme)) applyTheme();
    if (isPlaygroundElement(e.target, PLAYGROUND_IDS.playgroundDevice)) applyDevice();
});

// `load` doesn't bubble, so it is caught on its way down.
document.addEventListener(
    "load",
    (e) => {
        if (isPlaygroundElement(e.target, PLAYGROUND_IDS.playgroundPreview)) syncPreview();
    },
    true,
);

// A preview that loaded before this script ran.
syncPreview();
