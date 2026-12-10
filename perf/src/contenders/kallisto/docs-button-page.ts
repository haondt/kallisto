import {
    ATTRIBUTE_ROWS,
    BUTTON_COLORS,
    BUTTON_VARIANTS,
    CODE_SAMPLES,
    EVENT_ROWS,
    MATRIX_DESCRIPTIONS,
    MATRIX_STATES,
    type MatrixState,
    PAGE_DESCRIPTION,
    PAGE_TITLE,
    PART_ROWS,
    PASSIVE_ROWS,
    SIDEBAR_GROUPS,
    SLOT_ROWS,
    VARIABLE_ROWS,
} from "../../scenarios/docs-button";
import { escapeHtml } from "../shared/escape-html";
import { type KallistoPageOptions, renderKallistoDocument } from "./document";

const CODE_SAMPLE_LANGUAGES = ["html", "javascript", "html", "html", "html", "html", "javascript", "html", "css"];

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
const codeList = (values: string) =>
    values
        ? values
              .split(", ")
              .map((value) => code(value))
              .join(" ")
        : "";

function renderCodeBlock(index: number): string {
    return `<k-code-block language="${CODE_SAMPLE_LANGUAGES[index]}" controls="copy wrap" code="${escapeHtml(CODE_SAMPLES[index] as string)}"></k-code-block>`;
}

function renderTable(headers: string[], rows: string[][]): string {
    return [
        `<k-table maxwidth="xl">`,
        `<k-thead><k-tr>${headers.map((header) => `<k-th>${header}</k-th>`).join("")}</k-tr></k-thead>`,
        `<k-tbody>`,
        ...rows.map((row) => `<k-tr>${row.map((cell) => `<k-td>${cell}</k-td>`).join("")}</k-tr>`),
        `</k-tbody>`,
        `</k-table>`,
    ].join("\n");
}

function renderButton(variant: string, color: string, state: MatrixState): string {
    const stateAttribute = state === "default" ? "" : ` ${state}`;
    return `<k-button variant="${variant}" color="${color}"${stateAttribute} data-perf-item>Button</k-button>`;
}

function renderMatrix(state: MatrixState): string {
    return renderTable(
        ["", ...BUTTON_COLORS.map(code)],
        BUTTON_VARIANTS.map((variant) => [
            code(variant),
            ...BUTTON_COLORS.map((color) => renderButton(variant, color, state)),
        ]),
    );
}

function renderSidebar(): string {
    return `<k-sidebar slot="sidebar" gap="card">
${SIDEBAR_GROUPS.map(
    (group) =>
        `<k-sidebar-section label="${group.label}" collapsible collapsed>${group.items
            .map((item) => `<k-sidebar-item href="#">${item}</k-sidebar-item>`)
            .join("")}</k-sidebar-section>`,
).join("\n")}
</k-sidebar>`;
}

const SECTION = `gap="card" flex="column"`;

function renderMatrixSection(state: MatrixState, index: number): string {
    const label = state === "default" ? "Looks and colors" : state === "disabled" ? "Disabled state" : "Loading state";
    return `<k-section label="${label}" link:path ${SECTION}>
<p>${MATRIX_DESCRIPTIONS[state]}</p>
${renderMatrix(state)}
${renderCodeBlock(2 + index)}
</k-section>`;
}

function renderContent(): string {
    return `<k-section variant="title" label="${PAGE_TITLE}" ${SECTION}>
<p>${PAGE_DESCRIPTION}</p>
</k-section>
<k-frame gap="card" flex="row"><k-button color="primary">Save</k-button><k-button variant="border">Cancel</k-button></k-frame>
${renderCodeBlock(0)}
<k-section label="Import" link ${SECTION}>${renderCodeBlock(1)}</k-section>
<k-section label="Attributes" link ${SECTION}>
${renderTable(
    ["Name", "Values", "Default", "Description"],
    ATTRIBUTE_ROWS.map((row) => [code(row.name), codeList(row.values), row.defaultValue ? code(row.defaultValue) : "", row.description]),
)}
</k-section>
<k-section label="Slots" link ${SECTION}>
${renderTable(["Name", "Description"], SLOT_ROWS.map((row) => [code(row.name), row.description]))}
</k-section>
<k-section label="Parts" link ${SECTION}>
${renderTable(["Name", "Description"], PART_ROWS.map((row) => [code(row.name), row.description]))}
</k-section>
<k-section label="Usage" link ${SECTION}>
${MATRIX_STATES.map(renderMatrixSection).join("\n")}
<k-section label="Type and form" link:path ${SECTION}>
<p>${code("submit")} and ${code("reset")} act on the enclosing form.</p>
<form id="demo"><k-buttons><k-button type="submit" color="primary">Send</k-button><k-button type="reset">Clear</k-button></k-buttons></form>
${renderCodeBlock(5)}
</k-section>
</k-section>
<k-section label="Events" link ${SECTION}>
${renderTable(
    ["Name", "Detail", "Cancel effect", "Description"],
    EVENT_ROWS.map((row) => [code(row.name), code(row.detail), row.cancelEffect, row.description]),
)}
${renderCodeBlock(6)}
</k-section>
<k-section label="Passive behavior" link ${SECTION}>
${renderTable(["Behavior", "Active", "Passive"], PASSIVE_ROWS.map((row) => [row.behavior, row.active, row.passive]))}
${renderCodeBlock(7)}
</k-section>
<k-section label="Variables" link ${SECTION}>
${renderTable(["Name", "Default", "Description"], VARIABLE_ROWS.map((row) => [code(row.name), code(row.defaultValue), row.description]))}
${renderCodeBlock(8)}
</k-section>
<k-hr></k-hr>`;
}

export function renderDocsButtonPage(options?: KallistoPageOptions): string {
    return renderKallistoDocument(
        PAGE_TITLE,
        `<k-content layout="document" maxwidth="l">
<k-page variant="seamless:sidebar">
<k-site-header slot="header"><a slot="brand" href="#">Kallisto</a></k-site-header>
${renderSidebar()}
<k-content id="content" maxwidth="full" layout="document">
<k-frame flex="column" spacing="article">
${renderContent()}
</k-frame>
</k-content>
</k-page>
</k-content>`,
        options,
    );
}
