import { resolveElementReferences } from "../../core/dom/element-reference.ts";
import { slugify } from "../../core/string.ts";
import { K_SECTION } from "../section/tag.ts";

/** The level of an element in the list, for an element that isn't a heading. A lower number is less indented. */
export const TOC_LEVEL_ATTRIBUTE = "data-k-toc-level";

/** What a `headings:flat` or `headings:nested` attribute with no value lists. */
export const TOC_DEFAULT_SELECTOR = `${K_SECTION}[label]`;

const READING_LINE_RATIO = 0.3;
const UNLEVELED = Number.POSITIVE_INFINITY;

export type TocEntry = { element: Element; text: string; depth: number };

/**
 * How deep an element belongs among the others in the list: its `TOC_LEVEL_ATTRIBUTE`, else the number in `h1` to
 * `h6`, else its `variant` for a `k-section`. An element with none of these, or a `label` section, is deeper than any
 * level.
 */
export function getLevelOf(element: Element) {
    const declared = element.getAttribute(TOC_LEVEL_ATTRIBUTE)?.trim();
    if (declared && Number.isFinite(Number(declared))) return Number(declared);

    const heading = /^h([1-6])$/.exec(element.localName);
    if (heading) return Number(heading[1]);

    if (element.localName === K_SECTION) {
        const sectionVariant = element.getAttribute("variant");
        if (sectionVariant) {
            if (sectionVariant === "title") return 1;
            if (sectionVariant === "subtitle") return 2;
            if (sectionVariant === "label") return UNLEVELED;
        }
        return 2;
    }

    return UNLEVELED;
}

export function resolveTableTextFor(element: Element) {
    const slottedLabel = element.localName === K_SECTION ? element.querySelector(':scope > [slot="label"]') : null;
    return (slottedLabel?.textContent ?? element.getAttribute("label") ?? element.textContent ?? "").trim();
}

function compareByDocumentOrder(first: Element, second: Element) {
    return first.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

/**
 * The entries for what `flatSelector` and `nestedSelector` find inside `source`, in document order.
 *
 * An element found by `nestedSelector` is as deep as the number of such elements around it. One found only by
 * `flatSelector` is as deep as that number plus its rank, which is its place among the distinct levels of the flat
 * ones.
 */
export function collectEntries(
    source: Element,
    flatSelector: string | null,
    nestedSelector: string | null,
): TocEntry[] {
    const nested = nestedSelector ? resolveElementReferences(source, nestedSelector, false) : [];
    const nestedSet = new Set(nested);
    const flat = (flatSelector ? resolveElementReferences(source, flatSelector, false) : []).filter(
        (element) => !nestedSet.has(element),
    );
    const levels = [...new Set(flat.map(getLevelOf))].sort((first, second) => first - second);
    return [...nested, ...flat].sort(compareByDocumentOrder).map((element) => {
        const nestedAround = nested.filter((other) => other !== element && other.contains(element)).length;
        const rank = nestedSet.has(element) ? 0 : levels.indexOf(getLevelOf(element));
        return { element, text: resolveTableTextFor(element), depth: nestedAround + rank };
    });
}

/** Gives each element without an `id` one made from its text, when it has any. */
export function assignMissingIds(elements: Element[]) {
    for (const element of elements) {
        if (!element.id) element.id = slugify(resolveTableTextFor(element));
    }
}

/** The vertical position, in the visible area of the scroller, past which a heading counts as the one being read. */
export function getReadingLine(visible: { top: number; bottom: number }) {
    return visible.top + (visible.bottom - visible.top) * READING_LINE_RATIO;
}

/** The index of the last entry whose top is at or above the line, else the first. */
export function findCurrentIndex(tops: number[], line: number) {
    let current = 0;
    for (const [index, top] of tops.entries()) if (top <= line) current = index;
    return current;
}
