import { beforeEach, expect, test } from "bun:test";
import "../../src/components/table/table.ts";
import { tableCellStyles } from "../../src/components/table/cell.styles.ts";
import { SORT_BUTTON_ATTRIBUTE } from "../../src/components/table/sort-button.ts";
import type { KTable } from "../../src/components/table/table.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

function settle() {
    return new Promise((resolve) => setTimeout(resolve, 20));
}

async function mount(content: string) {
    document.body.innerHTML = `<k-table>${content}</k-table>`;
    const table = document.querySelector("k-table") as KTable;
    await table.updateComplete;
    await settle();
    return table;
}

function bodyRows(table: Element) {
    return [...table.querySelectorAll("k-tbody k-tr")].map(
        (row) => `${row.textContent?.replace(/\s+/g, "")}${(row as HTMLElement).hidden ? "!" : ""}`,
    );
}

function clickSortButton(header: Element) {
    header.querySelector<HTMLElement>(`[${SORT_BUTTON_ATTRIBUTE}]`)?.click();
}

function readSort(header: Element) {
    return header.getAttribute("sort");
}

test("each cell gets its row, column and spans, and a header that grows gets the leftover space", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th colspan="2" grow>A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>1</k-td><k-td rowspan="2">2</k-td></k-tr><k-tr><k-td>3</k-td></k-tr></k-tbody>`);
    const places = [...table.querySelectorAll<HTMLElement>("k-th, k-td")].map((cell) =>
        ["--_cell-row", "--_cell-column", "--_cell-rows", "--_cell-columns"]
            .map((name) => cell.style.getPropertyValue(name))
            .join(","),
    );
    const grid = table.shadowRoot?.querySelector<HTMLElement>(".grid");

    expect(places.join(" ")).toBe("1,1,1,2 2,1,1,1 2,2,2,1 3,1,1,1");
    expect(grid?.style.getPropertyValue("--_table-tracks")).toBe("minmax(min-content, 1fr) minmax(min-content, 1fr)");
    expect(table.querySelector<HTMLElement>("k-th")?.style.getPropertyValue("--_cell-border")).toBe(
        "var(--k-color-border-strong)",
    );
});

test("a header's sort attribute sorts the rows, and removing it puts them back", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th sortable>N</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>b</k-td></k-tr><k-tr><k-td>c</k-td></k-tr><k-tr><k-td>a</k-td></k-tr></k-tbody>`);
    const header = table.querySelector("k-th") as HTMLElement;

    header.setAttribute("sort", "descending");
    await settle();
    expect(bodyRows(table)).toEqual(["c", "b", "a"]);

    header.setAttribute("sort", "ascending");
    await settle();
    expect(bodyRows(table)).toEqual(["a", "b", "c"]);

    header.removeAttribute("sort");
    await settle();
    expect(bodyRows(table)).toEqual(["b", "c", "a"]);
});

test("a header's filter hides the rows that don't match, and removing it shows them", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th>N</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>apple</k-td></k-tr><k-tr><k-td>berry</k-td></k-tr></k-tbody>`);
    const header = table.querySelector("k-th") as HTMLElement;

    header.setAttribute("filter", "ap");
    await settle();
    expect(bodyRows(table)).toEqual(["apple", "berry!"]);

    header.removeAttribute("filter");
    await settle();
    expect(bodyRows(table)).toEqual(["apple", "berry"]);
});

test("the outer border lands on the cells at the table's edges", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th>N</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>apple</k-td></k-tr></k-tbody>`);

    expect(table.querySelector<HTMLElement>("k-th")?.style.getPropertyValue("--_cell-radius-tl")).toBe(
        "var(--_cell-outer-radius, 0px)",
    );
    expect(table.querySelector<HTMLElement>("k-td")?.style.getPropertyValue("--_cell-left-border-width")).toBe(
        "var(--_cell-outer-border-width, 0px)",
    );
});

test("clicking a sortable header cycles its sort, clears the other headers, and fires the table's events", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th sortable>A</k-th><k-th sortable sort="ascending">B</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>2</k-td><k-td>x</k-td></k-tr><k-tr><k-td>1</k-td><k-td>y</k-td></k-tr></k-tbody>`);
    const [first, second] = [...table.querySelectorAll<HTMLElement>("k-th")] as [HTMLElement, HTMLElement];
    const heard: string[] = [];
    for (const type of ["k:before:sort", "k:after:sort"])
        table.addEventListener(type, (e) => {
            const { item, direction, source } = (e as CustomEvent).detail;
            heard.push(`${type} ${item === first} ${direction} ${source === table}`);
        });

    clickSortButton(first);
    await settle();
    expect([readSort(first), readSort(second), bodyRows(table)]).toEqual(["ascending", null, ["1y", "2x"]]);

    clickSortButton(first);
    await settle();
    expect([readSort(first), bodyRows(table)]).toEqual(["descending", ["2x", "1y"]]);

    clickSortButton(first);
    await settle();
    expect(readSort(first)).toBeNull();
    expect(heard).toHaveLength(6);
    expect(heard[0]).toBe("k:before:sort true ascending true");
});

test("cancelling k:before:sort leaves sort alone, and clicking a header never changes a nested table's", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th sortable>A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>
            <k-table><k-thead><k-tr><k-th sortable sort="descending">N</k-th></k-tr></k-thead></k-table>
        </k-td></k-tr></k-tbody>`);
    const outer = table.querySelector("k-th") as HTMLElement;
    const inner = table.querySelector("k-td k-th") as HTMLElement;
    table.addEventListener("k:before:sort", (e) => e.preventDefault(), { once: true });

    clickSortButton(outer);
    await settle();
    expect([readSort(outer), readSort(inner)]).toEqual([null, "descending"]);

    clickSortButton(outer);
    await settle();
    expect([readSort(outer), readSort(inner)]).toEqual(["ascending", "descending"]);
});

test("align is unset by default, and follows its attribute", async () => {
    const table = await mount("<k-tbody><k-tr><k-td>x</k-td></k-tr></k-tbody>");
    expect(table.align).toBeNull();

    table.setAttribute("align", "end");
    expect(table.align).toBe("end");

    table.removeAttribute("align");
    expect(table.align).toBeNull();
});

test("a header gets a sort button while it is sortable, and loses it when it stops being", async () => {
    const table = await mount("<k-thead><k-tr><k-th>Name</k-th></k-tr></k-thead>");
    const header = table.querySelector("k-th") as HTMLElement;
    expect(header.querySelector(`[${SORT_BUTTON_ATTRIBUTE}]`)).toBeNull();

    header.setAttribute("sortable", "");
    await settle();
    expect(header.querySelectorAll(`[${SORT_BUTTON_ATTRIBUTE}]`)).toHaveLength(1);
    expect(header.querySelector(`[${SORT_BUTTON_ATTRIBUTE}]`)?.parentElement).toBe(header);

    header.removeAttribute("sortable");
    await settle();
    expect(header.querySelector(`[${SORT_BUTTON_ATTRIBUTE}]`)).toBeNull();
    expect(header.hasAttribute("aria-sort")).toBe(false);
});

test("the sort button comes back when a morph removes it", async () => {
    const table = await mount("<k-thead><k-tr><k-th sortable>Name</k-th></k-tr></k-thead>");
    const header = table.querySelector("k-th") as HTMLElement;

    header.querySelector(`[${SORT_BUTTON_ATTRIBUTE}]`)?.remove();
    await settle();

    expect(header.querySelectorAll(`[${SORT_BUTTON_ATTRIBUTE}]`)).toHaveLength(1);
});

test("the cell styles are adopted once by each root that has a table", async () => {
    await mount("<k-tbody><k-tr><k-td>x</k-td></k-tr></k-tbody>");
    await mount("<k-tbody><k-tr><k-td>y</k-td></k-tr></k-tbody>");
    const adoptedByDocument = document.adoptedStyleSheets.length;
    expect(adoptedByDocument).toBeGreaterThan(0);

    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = "<k-table></k-table>";
    document.body.append(host);

    expect(root.adoptedStyleSheets).toHaveLength(1);
    expect(root.adoptedStyleSheets[0]).toBe(document.adoptedStyleSheets.at(-1));
    expect(document.adoptedStyleSheets).toHaveLength(adoptedByDocument);
});

test("the cells stay clear of the sticky bars when scrolled to", () => {
    const css = tableCellStyles.cssText;

    expect(css).toContain("scroll-margin-top: var(--_sticky-bars-height, 0px)");
    expect(css).toContain("scroll-margin-bottom: var(--_sticky-docks-height, 0px)");
});

test("an empty sort is the same as omitting it", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th sortable sort="">A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>2</k-td></k-tr><k-tr><k-td>1</k-td></k-tr></k-tbody>`);
    const header = table.querySelector("k-th") as HTMLElement;
    expect(bodyRows(table)).toEqual(["2", "1"]);
    expect(header.getAttribute("aria-sort")).toBe("none");

    clickSortButton(header);
    await settle();

    expect([readSort(header), bodyRows(table)]).toEqual(["ascending", ["1", "2"]]);
});
