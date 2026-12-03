import { PERF_READY_EVENT } from "../../ready";
import { createScrollers, type Scroller, type ScrollerList } from "../../scenarios/scrollers";
import { escapeHtml } from "../shared/escape-html";

function renderList(list: ScrollerList): string {
    const rows = list.rows.map(
        (row) =>
            `<div class="row"><div class="row-main"><span>${row.label}</span><button class="button" type="button">${row.buttonLabel}</button></div>${row.nested ? renderList(row.nested) : ""}</div>`,
    );
    return `<div class="scroller" data-perf-item>${rows.join("")}</div>`;
}

function renderScroller(scroller: Scroller): string {
    if (scroller.kind === "list") return renderList(scroller);
    if (scroller.kind === "code") return `<pre class="scroller scroller-x" data-perf-item><code>${escapeHtml(scroller.code)}</code></pre>`;
    return [
        `<div class="scroller scroller-x" data-perf-item><table>`,
        `<thead><tr>${scroller.headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>`,
        `<tbody>${scroller.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>`,
        `</table></div>`,
    ].join("");
}

export function renderScrollersPage(): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Scrollers</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<main class="units">
${createScrollers().map(renderScroller).join("\n")}
</main>
<script>window.dispatchEvent(new Event("${PERF_READY_EVENT}"))</script>
</body>
</html>
`;
}
