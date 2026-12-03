import { createScrollers, type Scroller, type ScrollerList } from "../../scenarios/scrollers";
import { escapeHtml } from "../shared/escape-html";
import { renderWebAwesomeDocument, type WebAwesomePageOptions } from "./document";

const TOP_LEVEL_HEIGHT = "12rem";
const NESTED_HEIGHT = "7rem";

function renderList(list: ScrollerList, height: string): string {
    const rows = list.rows.map(
        (row) =>
            `<div class="wa-stack wa-gap-xs"><div class="wa-cluster"><span>${row.label}</span><wa-button size="small">${row.buttonLabel}</wa-button></div>${row.nested ? renderList(row.nested, NESTED_HEIGHT) : ""}</div>`,
    );
    return `<wa-scroller orientation="vertical" style="height: ${height}" data-perf-item><div class="wa-stack wa-gap-xs">${rows.join("")}</div></wa-scroller>`;
}

function renderScroller(scroller: Scroller): string {
    if (scroller.kind === "list") return renderList(scroller, TOP_LEVEL_HEIGHT);
    if (scroller.kind === "code") {
        return `<wa-code-highlighter language="js" data-perf-item>${escapeHtml(scroller.code)}</wa-code-highlighter>`;
    }
    return [
        `<wa-scroller data-perf-item><table>`,
        `<thead><tr>${scroller.headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>`,
        `<tbody>${scroller.rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`).join("")}</tbody>`,
        `</table></wa-scroller>`,
    ].join("");
}

export function renderScrollersPage(options: WebAwesomePageOptions): string {
    return renderWebAwesomeDocument(
        "Scrollers",
        `<div class="wa-grid" style="--min-column-size: 18rem">
${createScrollers().map(renderScroller).join("\n")}
</div>`,
        options,
        { nativeStyles: true },
    );
}
