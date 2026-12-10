import { createScrollers, type Scroller, type ScrollerList } from "../../scenarios/scrollers";
import { escapeHtml } from "../shared/escape-html";
import { type KallistoPageOptions, renderKallistoDocument } from "./document";

const TOP_LEVEL_HEIGHT = "12rem";
const NESTED_HEIGHT = "7rem";

function renderList(list: ScrollerList, height: string): string {
    const rows = list.rows.map(
        (row) =>
            `<k-frame flex="column" gap="line"><k-frame flex="row" gap="line"><span>${row.label}</span><k-button>${row.buttonLabel}</k-button></k-frame>${row.nested ? renderList(row.nested, NESTED_HEIGHT) : ""}</k-frame>`,
    );
    return `<k-content maxwidth="full" style="height: ${height}" data-perf-item><k-frame flex="column" gap="line" padding="line">${rows.join("")}</k-frame></k-content>`;
}

function renderScroller(scroller: Scroller): string {
    if (scroller.kind === "list") return renderList(scroller, TOP_LEVEL_HEIGHT);
    if (scroller.kind === "code") {
        return `<k-code-block language="javascript" code="${escapeHtml(scroller.code)}" data-perf-item></k-code-block>`;
    }
    return [
        `<k-table maxwidth="m" data-perf-item>`,
        `<k-thead><k-tr>${scroller.headers.map((header) => `<k-th>${header}</k-th>`).join("")}</k-tr></k-thead>`,
        `<k-tbody>${scroller.rows.map((row) => `<k-tr>${row.map((cell) => `<k-td>${cell}</k-td>`).join("")}</k-tr>`).join("")}</k-tbody>`,
        `</k-table>`,
    ].join("");
}

export function renderScrollersPage(options?: KallistoPageOptions): string {
    return renderKallistoDocument(
        "Scrollers",
        `<k-frame grid="fill-4-collapsible" gap="card" padding="card">
${createScrollers().map(renderScroller).join("\n")}
</k-frame>`,
        options,
    );
}
