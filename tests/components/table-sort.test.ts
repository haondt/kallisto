import { beforeEach, expect, test } from "bun:test";
import "../../src/components/table/table.ts";
import { SORT_BUTTON_ATTRIBUTE } from "../../src/components/table/sort-button.ts";
import type { KTable } from "../../src/components/table/table.ts";
import { type KBeforeSortEvent, KTriggerSortEvent } from "../../src/core/events/common.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

function tick() {
    return new Promise((resolve) => setTimeout(resolve));
}

async function make(content: string, attributes = "") {
    const el = document.createElement("k-table") as KTable;
    if (attributes.includes("passive")) el.setAttribute("data-k-passive", "");
    el.innerHTML = content;
    document.body.append(el);
    await el.updateComplete;
    await tick();
    return el;
}

const simple = `
    <k-thead><k-tr><k-th sortable id="name">Name</k-th><k-th sortable id="age">Age</k-th></k-tr></k-thead>
    <k-tbody>
        <k-tr><k-td>Cleo</k-td><k-td>10</k-td></k-tr>
        <k-tr><k-td>Ada</k-td><k-td>9</k-td></k-tr>
        <k-tr><k-td>Bob</k-td><k-td>100</k-td></k-tr>
    </k-tbody>`;

function column(el: KTable, index: number) {
    return [...el.querySelectorAll("k-tbody k-tr")].map((row) => row.querySelectorAll("k-td")[index]?.textContent);
}
function th(el: KTable, id: string) {
    return el.querySelector<HTMLElement>(`#${id}`)!;
}
function sortButton(header: HTMLElement) {
    return header.querySelector<HTMLElement>(`[${SORT_BUTTON_ATTRIBUTE}]`);
}
async function click(header: HTMLElement) {
    sortButton(header)?.click();
    await tick();
}

test("a sortable header has a button, an icon and aria-sort", async () => {
    const el = await make(simple);
    const header = th(el, "name");

    expect(sortButton(header)?.getAttribute("icon")).toBe("arrow-down-narrow-wide");
    expect(sortButton(header)?.getAttribute("label")).toBe("Name");
    expect(header.getAttribute("aria-sort")).toBe("none");
});

test("a header that is not sortable has no button", async () => {
    const el = await make(`<k-thead><k-tr><k-th>Name</k-th></k-tr></k-thead>`);

    expect(sortButton(el.querySelector("k-th")!)).toBeNull();
    expect(el.querySelector("k-th")?.hasAttribute("aria-sort")).toBe(false);
});

test("clicking sorts ascending, then descending, then restores the order", async () => {
    const el = await make(simple);
    const name = th(el, "name");

    await click(name);
    expect(column(el, 0)).toEqual(["Ada", "Bob", "Cleo"]);
    expect(name.getAttribute("aria-sort")).toBe("ascending");

    await click(name);
    expect(column(el, 0)).toEqual(["Cleo", "Bob", "Ada"]);
    expect(sortButton(name)?.getAttribute("icon")).toBe("arrow-down-wide-narrow");

    await click(name);
    expect(column(el, 0)).toEqual(["Cleo", "Ada", "Bob"]);
    expect(name.hasAttribute("sort")).toBe(false);
});

test("compares numbers by value", async () => {
    const el = await make(simple);
    await click(th(el, "age"));

    expect(column(el, 1)).toEqual(["9", "10", "100"]);
});

test("a cell's value attribute is what is compared", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th sortable id="when">When</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td value="2">last</k-td></k-tr>
            <k-tr><k-td value="1">first</k-td></k-tr>
        </k-tbody>`);
    await click(th(el, "when"));

    expect(column(el, 0)).toEqual(["first", "last"]);
});

test("only one column sorts at a time", async () => {
    const el = await make(simple);
    await click(th(el, "name"));
    await click(th(el, "age"));

    expect(th(el, "name").hasAttribute("sort")).toBe(false);
    expect(th(el, "name").getAttribute("aria-sort")).toBe("none");
    expect(th(el, "age").getAttribute("sort")).toBe("ascending");
    expect(column(el, 1)).toEqual(["9", "10", "100"]);
});

test("a spanning header sorts by each column it spans in turn", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th sortable colspan="2" id="both">Both</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td>b</k-td><k-td>2</k-td></k-tr>
            <k-tr><k-td>a</k-td><k-td>2</k-td></k-tr>
            <k-tr><k-td>b</k-td><k-td>1</k-td></k-tr>
            <k-tr><k-td>a</k-td><k-td>1</k-td></k-tr>
        </k-tbody>`);
    await click(th(el, "both"));

    expect([...el.querySelectorAll("k-tbody k-tr")].map((r) => r.textContent?.replace(/\s/g, ""))).toEqual([
        "a1",
        "a2",
        "b1",
        "b2",
    ]);
});

test("a cell spanning the sorted column supplies its value", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th sortable id="first">A</k-th><k-th>B</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td>b</k-td><k-td>x</k-td></k-tr>
            <k-tr><k-td colspan="2">a</k-td></k-tr>
        </k-tbody>`);
    await click(th(el, "first"));

    expect(column(el, 0)).toEqual(["a", "b"]);
});

test("rows tied by a rowspan move as a bundle", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th sortable id="key">Key</k-th><k-th>Detail</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td rowspan="2">b</k-td><k-td>b1</k-td></k-tr>
            <k-tr><k-td>b2</k-td></k-tr>
            <k-tr><k-td>a</k-td><k-td>a1</k-td></k-tr>
        </k-tbody>`);
    await click(th(el, "key"));

    expect([...el.querySelectorAll("k-tbody k-tr")].map((r) => r.textContent?.replace(/\s/g, ""))).toEqual([
        "aa1",
        "bb1",
        "b2",
    ]);
});

test("the header rows are not sorted", async () => {
    const el = await make(`
        <k-thead>
            <k-tr><k-th sortable id="key">Z</k-th></k-tr>
            <k-tr><k-th>A</k-th></k-tr>
        </k-thead>
        <k-tbody><k-tr><k-td>2</k-td></k-tr><k-tr><k-td>1</k-td></k-tr></k-tbody>`);
    await click(th(el, "key"));

    expect([...el.querySelectorAll("k-thead k-th")].map((h) => h.textContent)).toEqual(["Z", "A"]);
});

test("each body is sorted on its own", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th sortable id="key">K</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>b</k-td></k-tr><k-tr><k-td>a</k-td></k-tr></k-tbody>
        <k-tbody><k-tr><k-td>d</k-td></k-tr><k-tr><k-td>c</k-td></k-tr></k-tbody>`);
    await click(th(el, "key"));

    expect([...el.querySelectorAll("k-td")].map((c) => c.textContent)).toEqual(["a", "b", "c", "d"]);
});

test("rows added while sorted are sorted in", async () => {
    const el = await make(simple);
    await click(th(el, "name"));
    el.querySelector("k-tbody")?.insertAdjacentHTML("beforeend", "<k-tr><k-td>Abe</k-td><k-td>1</k-td></k-tr>");
    await tick();

    expect(column(el, 0)).toEqual(["Abe", "Ada", "Bob", "Cleo"]);
});

test("a header that starts out with a sort sorts the table", async () => {
    const el = await make(simple.replace('id="name"', 'id="name" sort="descending"'));

    expect(column(el, 0)).toEqual(["Cleo", "Bob", "Ada"]);
});

test("k:before:sort carries the header and the direction", async () => {
    const el = await make(simple);
    const events: KBeforeSortEvent[] = [];
    el.addEventListener("k:before:sort", (event) => events.push(event));
    await click(th(el, "name"));

    expect(events).toHaveLength(1);
    expect(events[0]?.detail).toMatchObject({ item: th(el, "name"), direction: "ascending" });
});

test("cancelling k:before:sort leaves the table alone", async () => {
    const el = await make(simple);
    el.addEventListener("k:before:sort", (event) => event.preventDefault());
    await click(th(el, "name"));

    expect(th(el, "name").hasAttribute("sort")).toBe(false);
    expect(column(el, 0)).toEqual(["Cleo", "Ada", "Bob"]);
});

test("a passive table fires k:before:sort and changes nothing", async () => {
    const el = await make(simple, "data-k-passive");
    let fired = 0;
    el.addEventListener("k:before:sort", () => fired++);
    await click(th(el, "name"));

    expect(fired).toBe(1);
    expect(th(el, "name").hasAttribute("sort")).toBe(false);
    expect(column(el, 0)).toEqual(["Cleo", "Ada", "Bob"]);
});

test("a passive table still sorts when the page sets a sort", async () => {
    const el = await make(simple, "data-k-passive");
    th(el, "name").setAttribute("sort", "ascending");
    await tick();

    expect(column(el, 0)).toEqual(["Ada", "Bob", "Cleo"]);
    expect(th(el, "name").getAttribute("aria-sort")).toBe("ascending");
});

test("k:after:sort fires once the header has its new sort, and not when cancelled or passive", async () => {
    const el = await make(simple);
    const seen: unknown[] = [];
    el.addEventListener("k:after:sort", (event) =>
        seen.push([(event.detail.item as HTMLElement).getAttribute("sort"), event.detail.direction]),
    );

    await click(th(el, "name"));
    expect(seen).toEqual([["ascending", "ascending"]]);

    el.addEventListener("k:before:sort", (event) => event.preventDefault(), { once: true });
    await click(th(el, "name"));
    expect(seen).toHaveLength(1);
});

test("a passive table fires no k:after:sort", async () => {
    const el = await make(simple, "data-k-passive");
    let fired = 0;
    el.addEventListener("k:after:sort", () => fired++);
    await click(th(el, "name"));

    expect(fired).toBe(0);
});

function logSortEvents(el: KTable) {
    const log: string[] = [];
    for (const type of ["k:before:sort", "k:after:sort"] as const)
        el.addEventListener(type, (e) => log.push(`${type} ${e.detail.item.id} ${e.detail.direction}`));
    return log;
}

test("k:trigger:sort sorts by a header, and unsorts the others", async () => {
    const el = await make(simple);
    const log = logSortEvents(el);
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "age"), "descending"));
    await tick();

    expect(th(el, "name").hasAttribute("sort")).toBe(false);
    expect(th(el, "age").getAttribute("sort")).toBe("descending");
    expect(column(el, 1)).toEqual(["100", "10", "9"]);
    expect(log).toEqual([
        "k:before:sort name ascending",
        "k:after:sort name ascending",
        "k:before:sort age descending",
        "k:after:sort age descending",
    ]);
});

test("k:trigger:sort takes a selector, and sorts a header that is not sortable", async () => {
    const el = await make(
        `<k-thead><k-tr><k-th id="name">Name</k-th></k-tr></k-thead><k-tbody><k-tr><k-td>B</k-td></k-tr><k-tr><k-td>A</k-td></k-tr></k-tbody>`,
    );
    el.dispatchEvent(new KTriggerSortEvent(null, "#name"));
    await tick();

    expect(th(el, "name").getAttribute("sort")).toBe("ascending");
    expect(column(el, 0)).toEqual(["A", "B"]);
});

test("k:trigger:sort with null unsorts the header", async () => {
    const el = await make(simple);
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name"), null));
    await tick();

    expect(th(el, "name").hasAttribute("sort")).toBe(false);
    expect(column(el, 0)).toEqual(["Cleo", "Ada", "Bob"]);
});

test("k:trigger:sort fires nothing when the header already has that sort", async () => {
    const el = await make(simple);
    const log = logSortEvents(el);
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name"), null));
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));
    log.length = 0;
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));

    expect(log).toEqual([]);
});

test("k:trigger:sort ignores anything that is not a header of the table", async () => {
    const el = await make(simple);
    const log = logSortEvents(el);
    el.dispatchEvent(new KTriggerSortEvent(null, el.querySelector("k-td")!));

    expect(log).toEqual([]);
});

test("cancelling k:before:sort stops k:trigger:sort", async () => {
    const el = await make(simple);
    el.addEventListener("k:before:sort", (e) => e.preventDefault());
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));

    expect(th(el, "name").hasAttribute("sort")).toBe(false);
});

test("a passive table fires k:before:sort for k:trigger:sort and changes nothing", async () => {
    const el = await make(simple, "data-k-passive");
    const log = logSortEvents(el);
    el.dispatchEvent(new KTriggerSortEvent(null, th(el, "name")));

    expect(log).toEqual(["k:before:sort name ascending"]);
    expect(th(el, "name").hasAttribute("sort")).toBe(false);
});

test("a sorted nested table does not stop its parent from sorting", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th>
            <k-table><k-thead><k-tr><k-th sortable sort="ascending">Inner</k-th></k-tr></k-thead></k-table>
        </k-th><k-th sortable id="outer">Name</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td>1</k-td><k-td>Cleo</k-td></k-tr>
            <k-tr><k-td>2</k-td><k-td>Ada</k-td></k-tr>
        </k-tbody>`);

    await click(th(el, "outer"));

    expect(column(el, 1)).toEqual(["Ada", "Cleo"]);
});
