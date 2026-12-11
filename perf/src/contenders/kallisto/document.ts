import { PERF_READY_EVENT } from "../../ready";

// `KAfterReadyEvent.type` in the library, which is not importable from here without type-checking all of src/
const AFTER_READY_EVENT = "k:after:ready";
const KALLISTO_TAG_PREFIX = "k-";
// Tags that `k-table` styles and never registers, so they never dispatch the event
const UNREGISTERED_TAGS = ["k-thead", "k-tbody", "k-tr", "k-th", "k-td"];

export interface KallistoPageOptions {
    // Where the loader gets the library, from the page. Without it the loader loads kallisto.min.js beside itself
    librarySource?: string;
    // Whether the page turns on progressive rendering
    isProgressive?: boolean;
}

// Counts the elements in the page's own markup, once it is parsed, and waits for that many to have rendered. Elements a
// component renders in its shadow root don't dispatch the event.
const READY_SCRIPT = `<script>
let readyElementCount = 0;
let expectedElementCount = Infinity;
const dispatchWhenAllReady = () => {
    if (readyElementCount >= expectedElementCount) window.dispatchEvent(new Event("${PERF_READY_EVENT}"));
};
document.addEventListener("${AFTER_READY_EVENT}", () => {
    readyElementCount++;
    dispatchWhenAllReady();
});
document.addEventListener("DOMContentLoaded", () => {
    expectedElementCount = [...document.body.getElementsByTagName("*")].filter((element) =>
        element.localName.startsWith("${KALLISTO_TAG_PREFIX}") && !${JSON.stringify(UNREGISTERED_TAGS)}.includes(element.localName),
    ).length;
    dispatchWhenAllReady();
});
</script>`;

export function renderKallistoDocument(
    title: string,
    body: string,
    { librarySource, isProgressive }: KallistoPageOptions = {},
): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>${isProgressive ? `\n<meta name="kallisto-config" data-k-progressive>` : ""}
${READY_SCRIPT}
<link rel="stylesheet" href="../assets/kallisto.min.css">
<link rel="stylesheet" href="../assets/kallisto.extras.min.css">
<script src="../assets/kallisto.loader.min.js"${librarySource ? ` data-k-src="${librarySource}"` : ""} defer></script>
</head>
<body>
${body}
</body>
</html>
`;
}
