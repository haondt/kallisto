import { beforeEach, expect, test } from "bun:test";
import "../../src/components/table/table.ts";
import "../../src/components/tbody/tbody.ts";
import "../../src/components/td/td.ts";
import "../../src/components/th/th.ts";
import "../../src/components/thead/thead.ts";
import "../../src/components/tr/tr.ts";
import type { KTable } from "../../src/components/table/table.ts";
import type { KTd } from "../../src/components/td/td.ts";
import type { KTh } from "../../src/components/th/th.ts";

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
    const click = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true });
    header.shadowRoot?.querySelector("button")?.dispatchEvent(click);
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
    const header = table.querySelector("k-th") as KTh;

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
    const header = table.querySelector("k-th") as KTh;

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
    const [first, second] = [...table.querySelectorAll<KTh>("k-th")] as [KTh, KTh];
    const heard: string[] = [];
    for (const type of ["k:before:sort", "k:after:sort"])
        table.addEventListener(type, (e) => {
            const { item, direction, source } = (e as CustomEvent).detail;
            heard.push(`${type} ${item === first} ${direction} ${source === table}`);
        });

    clickSortButton(first);
    await settle();
    expect([first.sort, second.sort, bodyRows(table)]).toEqual(["ascending", null, ["1y", "2x"]]);

    clickSortButton(first);
    await settle();
    expect([first.sort, bodyRows(table)]).toEqual(["descending", ["2x", "1y"]]);

    clickSortButton(first);
    await settle();
    expect(first.sort).toBeNull();
    expect(heard).toHaveLength(6);
    expect(heard[0]).toBe("k:before:sort true ascending true");
});

test("cancelling k:before:sort leaves sort alone, and clicking a header never changes a nested table's", async () => {
    const table = await mount(`
        <k-thead><k-tr><k-th sortable>A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>
            <k-table><k-thead><k-tr><k-th sortable sort="descending">N</k-th></k-tr></k-thead></k-table>
        </k-td></k-tr></k-tbody>`);
    const outer = table.querySelector("k-th") as KTh;
    const inner = table.querySelector("k-td k-th") as KTh;
    table.addEventListener("k:before:sort", (e) => e.preventDefault(), { once: true });

    clickSortButton(outer);
    await settle();
    expect([outer.sort, inner.sort]).toEqual([null, "descending"]);

    clickSortButton(outer);
    await settle();
    expect([outer.sort, inner.sort]).toEqual(["ascending", "descending"]);
});

test("a cell's value attribute follows its property", async () => {
    const table = await mount("<k-tbody><k-tr><k-td>x</k-td></k-tr></k-tbody>");
    const cell = table.querySelector("k-td") as KTd;

    cell.value = "key";
    await cell.updateComplete;

    expect(cell.getAttribute("value")).toBe("key");
});

test("align is unset by default, and follows its attribute", async () => {
    const table = await mount("<k-tbody><k-tr><k-td>x</k-td></k-tr></k-tbody>");
    expect(table.align).toBeNull();

    table.setAttribute("align", "end");
    expect(table.align).toBe("end");

    table.removeAttribute("align");
    expect(table.align).toBeNull();
});
