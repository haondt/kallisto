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
import { renderWebAwesomeDocument, type WebAwesomePageOptions } from "./document";

const CODE_SAMPLE_LANGUAGES = ["html", "js", "html", "html", "html", "html", "js", "html", "css"];
// Web Awesome has five variants and five appearances, so the matrix of looks and colors cycles through them
const APPEARANCES = ["accent", "filled", "outlined", "filled-outlined", "plain", "plain"];
const VARIANTS = ["neutral", "brand", "success", "warning", "danger"];

const code = (text: string) => `<code>${escapeHtml(text)}</code>`;
const codeList = (values: string) =>
    values
        ? values
              .split(", ")
              .map((value) => code(value))
              .join(" ")
        : "";

const renderCodeBlock = (index: number) =>
    `<wa-code-highlighter language="${CODE_SAMPLE_LANGUAGES[index]}">${escapeHtml(CODE_SAMPLES[index] as string)}</wa-code-highlighter>`;

function renderTable(headers: string[], rows: string[][]): string {
    return [
        `<wa-scroller><table>`,
        `<thead><tr>${headers.map((header) => `<th>${header}</th>`).join("")}</tr></thead>`,
        `<tbody>`,
        ...rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`),
        `</tbody>`,
        `</table></wa-scroller>`,
    ].join("\n");
}

function renderButton(rowIndex: number, columnIndex: number, state: MatrixState): string {
    const stateAttribute = state === "default" ? "" : ` ${state}`;
    return `<wa-button appearance="${APPEARANCES[rowIndex]}" variant="${VARIANTS[columnIndex % VARIANTS.length]}"${stateAttribute} data-perf-item>Button</wa-button>`;
}

function renderMatrix(state: MatrixState): string {
    return renderTable(
        ["", ...BUTTON_COLORS.map(code)],
        BUTTON_VARIANTS.map((variant, rowIndex) => [
            code(variant),
            ...BUTTON_COLORS.map((_, columnIndex) => renderButton(rowIndex, columnIndex, state)),
        ]),
    );
}

function renderNavigation(): string {
    return `<nav slot="navigation" class="wa-stack">
${SIDEBAR_GROUPS.map(
    (group) =>
        `<wa-details summary="${group.label}"><div class="wa-stack">${group.items.map((item) => `<a href="#">${item}</a>`).join("")}</div></wa-details>`,
).join("\n")}
</nav>`;
}

function renderMatrixSection(state: MatrixState, index: number): string {
    const label = state === "default" ? "Looks and colors" : state === "disabled" ? "Disabled state" : "Loading state";
    return `<section class="wa-stack">
<h3>${label}</h3>
<p>${MATRIX_DESCRIPTIONS[state]}</p>
${renderMatrix(state)}
${renderCodeBlock(2 + index)}
</section>`;
}

function renderContent(): string {
    return `<h1>${PAGE_TITLE}</h1>
<p>${PAGE_DESCRIPTION}</p>
<div class="wa-cluster"><wa-button variant="brand">Save</wa-button><wa-button appearance="outlined">Cancel</wa-button></div>
${renderCodeBlock(0)}
<section class="wa-stack"><h2>Import</h2>${renderCodeBlock(1)}</section>
<section class="wa-stack"><h2>Attributes</h2>
${renderTable(
    ["Name", "Values", "Default", "Description"],
    ATTRIBUTE_ROWS.map((row) => [code(row.name), codeList(row.values), row.defaultValue ? code(row.defaultValue) : "", row.description]),
)}
</section>
<section class="wa-stack"><h2>Slots</h2>
${renderTable(["Name", "Description"], SLOT_ROWS.map((row) => [code(row.name), row.description]))}
</section>
<section class="wa-stack"><h2>Parts</h2>
${renderTable(["Name", "Description"], PART_ROWS.map((row) => [code(row.name), row.description]))}
</section>
<section class="wa-stack"><h2>Usage</h2>
${MATRIX_STATES.map(renderMatrixSection).join("\n")}
<section class="wa-stack">
<h3>Type and form</h3>
<p>${code("submit")} and ${code("reset")} act on the enclosing form.</p>
<form id="demo" class="wa-cluster"><wa-button type="submit" variant="brand">Send</wa-button><wa-button type="reset">Clear</wa-button></form>
${renderCodeBlock(5)}
</section>
</section>
<section class="wa-stack"><h2>Events</h2>
${renderTable(
    ["Name", "Detail", "Cancel effect", "Description"],
    EVENT_ROWS.map((row) => [code(row.name), code(row.detail), row.cancelEffect, row.description]),
)}
${renderCodeBlock(6)}
</section>
<section class="wa-stack"><h2>Passive behavior</h2>
${renderTable(["Behavior", "Active", "Passive"], PASSIVE_ROWS.map((row) => [row.behavior, row.active, row.passive]))}
${renderCodeBlock(7)}
</section>
<section class="wa-stack"><h2>Variables</h2>
${renderTable(["Name", "Default", "Description"], VARIABLE_ROWS.map((row) => [code(row.name), code(row.defaultValue), row.description]))}
${renderCodeBlock(8)}
</section>
<hr>`;
}

export function renderDocsButtonPage(options: WebAwesomePageOptions): string {
    return renderWebAwesomeDocument(
        PAGE_TITLE,
        `<wa-page>
<header slot="header"><a href="#">Kallisto</a></header>
${renderNavigation()}
<main class="wa-stack">
${renderContent()}
</main>
</wa-page>`,
        options,
        { nativeStyles: true, bodyStyle: "margin: 0; padding: 0" },
    );
}
