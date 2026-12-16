// Checks the docs site against the subset of project conventions that can be enforced mechanically.

import { Glob } from "bun";
import { Window } from "happy-dom";

const SITE_DIR = `${import.meta.dir}/../docs/src/site`;
const PAGES_DIR = `${SITE_DIR}/pages`;

const SECTION_COMPONENTS = {
    Import: "ImportSection",
    Attributes: "AttributesSection",
    Slots: "SlotsSection",
    Parts: "PartsSection",
    Usage: "UsageSection",
    Events: "EventsSection",
    "Passive behavior": "PassiveSection",
    "Lite component": "LiteSection",
    Variables: "VariablesSection",
} as const;
const SECTION_LABELS = Object.keys(SECTION_COMPONENTS);
const OPTIONAL_SECTION_LABELS = ["Usage", "Lite component"];
const MAX_SENTENCES = { Attributes: 1, Slots: 1, Parts: 1, Events: 2 } as const;
const INLINE_TAGS = ["a", "em", "strong", "span", "code", "k-code", "ComponentTag"];
const CLOSING_TAG_BEFORE_OPENING_TAG = /<\/([\w-]+)>[ \t]*<([A-Za-z][\w-]*)/g;
const HTMX_ATTRIBUTE = /\bhx-[a-z]/;
const INTERNAL_LINK = /<a\b[^>]*\bhref=\{url\([^>]*>/g;
// A demo, or a code block, whether it is self-closing or has children. The tag may hold template strings with `>` in them.
const EXAMPLE =
    /<Demo\b[\s\S]*?<\/Demo>|<k-code-block\b(?:[^>`]|`[^`]*`)*\/>|<k-code-block\b(?:[^>`]|`[^`]*`)*>[\s\S]*?<\/k-code-block>/g;

const problems: string[] = [];
function report(file: string, message: string, { line, text }: { line?: number; text?: string } = {}) {
    const location = `${file.replace(`${SITE_DIR}/`, "docs/src/site/")}${line ? `:${line}` : ""}`;
    problems.push(`${location}: ${message}${text ? `\n    ${text}` : ""}`);
}

/** The line of the first match of `pattern` in `source`, from the first match of `after` on, or `undefined`. */
function findLine(source: string, pattern: string, after = "") {
    const start = after ? source.indexOf(after) : 0;
    const index = source.indexOf(pattern, Math.max(start, 0));
    return index === -1 ? undefined : source.slice(0, index).split("\n").length;
}

function findHtmxInExamples(source: string) {
    for (const example of source.matchAll(EXAMPLE)) {
        const lineInExample = example[0].split("\n").findIndex((line) => HTMX_ATTRIBUTE.test(line));
        if (lineInExample !== -1) return source.slice(0, example.index).split("\n").length + lineInExample;
    }
    return undefined;
}

function countSentences(text: string) {
    const withoutAbbreviations = text.replace(/\b(e\.g|i\.e)\./gi, "$1");
    return withoutAbbreviations.split(/[.!?](?:\s|$)/).filter((sentence) => sentence.trim()).length;
}

// The sections beside the title are the page's own: the ones in a demo are not part of its structure.
function getTopLevelSections(document: Document) {
    const title = document.querySelector('k-section[variant="title"]')!;
    return [...title.parentElement!.querySelectorAll(":scope > k-section[label]")];
}

function lintSectionStructure(file: string, source: string, document: Document) {
    const sections = getTopLevelSections(document);
    const labels = sections.map((section) => section.getAttribute("label")!).filter((l) => SECTION_LABELS.includes(l));
    const expected = SECTION_LABELS.filter(
        (label) => !OPTIONAL_SECTION_LABELS.includes(label) || labels.includes(label),
    );
    const titleLine = findLine(source, "<ComponentTitle");
    if (labels.join() !== expected.join()) {
        report(file, `sections are ${labels.join(", ")}, expected ${expected.join(", ")}`, { line: titleLine });
    }
    for (const section of sections) {
        const label = section.getAttribute("label")!;
        if (section.hasAttribute("link")) continue;
        const line =
            findLine(source, `label="${label}"`) ??
            findLine(source, `<${SECTION_COMPONENTS[label as keyof typeof SECTION_COMPONENTS]}`);
        report(file, `the section "${label}" has no link`, { line });
    }
    const title = document.querySelector('k-section[variant="title"]')!;
    if (title.hasAttribute("link") || title.hasAttribute("link:path")) {
        report(file, "the title section has a link", { line: titleLine });
    }
}

function lintUsageSubsections(file: string, source: string, document: Document) {
    for (const subsection of document.querySelectorAll('k-section[label="Usage"] > k-section')) {
        const label = subsection.getAttribute("label");
        const line = findLine(source, `label="${label}"`, "<UsageSection");
        if (!subsection.hasAttribute("link:path")) {
            report(file, `the usage subsection "${label}" has no link:path`, { line });
        }
        if (subsection.getAttribute("flex") !== "column" || subsection.getAttribute("gap") !== "card") {
            report(file, `the usage subsection "${label}" is not flex="column" gap="card"`, { line });
        }
    }
}

function lintDescriptionLengths(file: string, source: string, document: Document) {
    for (const [label, maxSentences] of Object.entries(MAX_SENTENCES)) {
        const rows = document.querySelectorAll(`k-section[label="${label}"] k-tbody > k-tr`);
        const component = `<${SECTION_COMPONENTS[label as keyof typeof SECTION_COMPONENTS]}`;
        for (const row of rows) {
            const cells = [...row.querySelectorAll(":scope > k-td")];
            // An event spans rows, one for each field of its detail. Only its first row has its description.
            const description =
                label === "Events" ? (cells[0]?.hasAttribute("rowspan") ? cells.at(-1) : null) : cells[1];
            const text = (description?.textContent ?? "").replace(/\s+/g, " ").trim();
            const sentences = countSentences(text);
            if (sentences <= maxSentences) continue;
            const name = cells[0]?.textContent?.trim() ?? "";
            const line =
                findLine(source, `name: "${name.replace(/^\[|\]$/g, "")}"`, component) ?? findLine(source, component);
            report(file, `${label} "${name}" has ${sentences} sentences in its description, at most ${maxSentences}`, {
                line,
                text,
            });
        }
    }
}

const window = new Window();
for (const path of new Glob("**/*.tsx").scanSync({ cwd: PAGES_DIR })) {
    const file = `${PAGES_DIR}/${path}`;
    const source = await Bun.file(file).text();
    if (!source.includes("<ComponentTitle")) continue;
    // The playground's iframe can't load in happy-dom.
    const html = String(await (await import(file)).default()).replace(/<iframe[\s\S]*?<\/iframe>/g, "");
    window.document.body.innerHTML = html;
    const document = window.document as unknown as Document;
    lintSectionStructure(file, source, document);
    lintUsageSubsections(file, source, document);
    lintDescriptionLengths(file, source, document);
    const htmxLine = findHtmxInExamples(source);
    if (htmxLine) report(file, "a component page example uses htmx", { line: htmxLine });
}

for await (const path of new Glob("**/*.tsx").scan({ cwd: SITE_DIR })) {
    const source = await Bun.file(`${SITE_DIR}/${path}`).text();
    // Links outside pages may inherit boosting, like the sidebar's.
    for (const link of path.startsWith("pages/") ? source.matchAll(INTERNAL_LINK) : []) {
        if (/\bhx-boost\b/.test(link[0])) continue;
        report(`${SITE_DIR}/${path}`, "a link to a page in the site is not boosted", {
            line: source.slice(0, link.index).split("\n").length,
        });
    }
    const lines = source.split("\n");
    lines.forEach((text, index) => {
        const hasBlockBoundary = [...text.matchAll(CLOSING_TAG_BEFORE_OPENING_TAG)].some(
            ([, closing = "", opening = ""]) => !INLINE_TAGS.includes(closing) || !INLINE_TAGS.includes(opening),
        );
        if (hasBlockBoundary) {
            report(`${SITE_DIR}/${path}`, "a closing tag precedes an opening tag", {
                line: index + 1,
                text: text.trim(),
            });
        }
    });
}

if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
}
