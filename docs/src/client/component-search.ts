import {
    COMPONENT_SEARCH_EMPTY_ATTRIBUTE,
    COMPONENT_SEARCH_INPUT_ATTRIBUTE,
    COMPONENT_SEARCH_ROW_ATTRIBUTE,
} from "../component-search.ts";

// Every typed word has to appear in the row's text or keywords.
function filterComponentRows(query: string) {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const rows = document.querySelectorAll<HTMLElement>(`[${COMPONENT_SEARCH_ROW_ATTRIBUTE}]`);
    let shown = 0;
    for (const row of rows) {
        const haystack = `${row.textContent} ${row.getAttribute(COMPONENT_SEARCH_ROW_ATTRIBUTE)}`.toLowerCase();
        row.hidden = !words.every((word) => haystack.includes(word));
        if (!row.hidden) shown++;
    }
    for (const empty of document.querySelectorAll<HTMLElement>(`[${COMPONENT_SEARCH_EMPTY_ATTRIBUTE}]`)) {
        empty.hidden = shown > 0;
    }
}

// On the document, so it keeps working after htmx swaps the page.
document.addEventListener("input", (event) => {
    const input = event.target;
    if (input instanceof HTMLElement && input.hasAttribute(COMPONENT_SEARCH_INPUT_ATTRIBUTE)) {
        filterComponentRows((input as HTMLElement & { value: string }).value);
    }
});
