import { PERF_READY_EVENT } from "../../ready";

export interface WebAwesomePageOptions {
    // Where the page gets Web Awesome's styles and utilities, from the page
    stylesDir: string;
    allDefinedModule: string;
    componentScript: string;
}

// Web Awesome's own way to wait for components: every one in the page defined, then every one rendered
function renderReadyScript(allDefinedModule: string): string {
    return `<script type="module">
import { allDefined } from "${allDefinedModule}";
await allDefined();
const components = [...document.querySelectorAll("*")].filter((element) => element.localName.startsWith("wa-"));
await Promise.all(components.map((component) => component.updateComplete));
window.dispatchEvent(new Event("${PERF_READY_EVENT}"));
</script>`;
}

export function renderWebAwesomeDocument(
    title: string,
    body: string,
    options: WebAwesomePageOptions,
    { nativeStyles = false, bodyStyle = "" } = {},
): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<link rel="stylesheet" href="${options.stylesDir}/themes/default.css">
<link rel="stylesheet" href="${options.stylesDir}/utilities.css">${nativeStyles ? `\n<link rel="stylesheet" href="${options.stylesDir}/native.css">` : ""}
<script type="module" src="${options.componentScript}"></script>
${renderReadyScript(options.allDefinedModule)}
</head>
<body${bodyStyle ? ` style="${bodyStyle}"` : ""}>
${body}
</body>
</html>
`;
}
