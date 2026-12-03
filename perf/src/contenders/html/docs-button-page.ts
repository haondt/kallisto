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

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
const codeList = (values: string) =>
    values
        ? values
              .split(", ")
              .map((value) => code(value))
              .join(" ")
        : "";

function renderTable(headers: string[], rows: string[][]): string {
    return [
        `<div class="table-scroll"><table>`,
        `<thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>`,
        `<tbody>`,
        ...rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`),
        `</tbody>`,
        `</table></div>`,
    ].join("\n");
}

const renderCodeBlock = (sample: string) => `<pre><code>${escapeHtml(sample)}</code></pre>`;

function renderButton(variant: string, color: string, state: MatrixState): string {
    const stateAttributes = state === "disabled" ? " disabled" : state === "loading" ? ' data-loading aria-busy="true"' : "";
    return `<button class="button" type="button" data-perf-item data-variant="${variant}" data-color="${color}"${stateAttributes}>Button</button>`;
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
    return SIDEBAR_GROUPS.map(
        (group) =>
            `<section><h3>${group.label}</h3><ul>${group.items.map((item) => `<li><a href="#">${item}</a></li>`).join("")}</ul></section>`,
    ).join("\n");
}

function renderContent(): string {
    const matrixSections = MATRIX_STATES.map(
        (state, index) => `<section id="${state}">
<h3>${state === "default" ? "Looks and colors" : state === "disabled" ? "Disabled state" : "Loading state"}</h3>
<p>${MATRIX_DESCRIPTIONS[state]}</p>
${renderMatrix(state)}
${renderCodeBlock(CODE_SAMPLES[2 + index] as string)}
</section>`,
    ).join("\n");
    return `<h1>${PAGE_TITLE}</h1>
<p>${PAGE_DESCRIPTION}</p>
<div class="cluster"><button class="button" type="button" data-color="primary">Save</button><button class="button" type="button" data-variant="border">Cancel</button></div>
${renderCodeBlock(CODE_SAMPLES[0] as string)}
<section id="import"><h2>Import</h2>${renderCodeBlock(CODE_SAMPLES[1] as string)}</section>
<section id="attributes"><h2>Attributes</h2>
${renderTable(
    ["Name", "Values", "Default", "Description"],
    ATTRIBUTE_ROWS.map((row) => [code(row.name), codeList(row.values), row.defaultValue ? code(row.defaultValue) : "", row.description]),
)}
</section>
<section id="slots"><h2>Slots</h2>
${renderTable(["Name", "Description"], SLOT_ROWS.map((row) => [code(row.name), row.description]))}
</section>
<section id="parts"><h2>Parts</h2>
${renderTable(["Name", "Description"], PART_ROWS.map((row) => [code(row.name), row.description]))}
</section>
<section id="usage"><h2>Usage</h2>
${matrixSections}
<section id="form">
<h3>Type and form</h3>
<p>${code("submit")} and ${code("reset")} act on the enclosing form.</p>
<form id="demo" class="cluster"><button class="button" type="submit" data-color="primary">Send</button><button class="button" type="reset">Clear</button></form>
${renderCodeBlock(CODE_SAMPLES[5] as string)}
</section>
</section>
<section id="events"><h2>Events</h2>
${renderTable(
    ["Name", "Detail", "Cancel effect", "Description"],
    EVENT_ROWS.map((row) => [code(row.name), code(row.detail), row.cancelEffect, row.description]),
)}
${renderCodeBlock(CODE_SAMPLES[6] as string)}
</section>
<section id="passive"><h2>Passive behavior</h2>
${renderTable(["Behavior", "Active", "Passive"], PASSIVE_ROWS.map((row) => [row.behavior, row.active, row.passive]))}
${renderCodeBlock(CODE_SAMPLES[7] as string)}
</section>
<section id="variables"><h2>Variables</h2>
${renderTable(["Name", "Default", "Description"], VARIABLE_ROWS.map((row) => [code(row.name), code(row.defaultValue), row.description]))}
${renderCodeBlock(CODE_SAMPLES[8] as string)}
</section>
<hr>`;
}

export function renderDocsButtonPage(): string {
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${PAGE_TITLE}</title>
<link rel="stylesheet" href="styles.css">
</head>
<body>
<header class="site-header"><a href="#">Kallisto</a><a href="#">Docs</a><a href="#">Components</a></header>
<div class="layout">
<nav class="sidebar">
${renderSidebar()}
</nav>
<main class="content">
${renderContent()}
</main>
</div>
<script>window.dispatchEvent(new Event("perf:ready"))</script>
</body>
</html>
`;
}
