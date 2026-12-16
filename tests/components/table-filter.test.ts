import { beforeEach, expect, test } from "bun:test";
import "../../src/components/table/table.ts";
import type { KTable } from "../../src/components/table/table.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

function tick() {
    return new Promise((resolve) => setTimeout(resolve));
}

async function make(content: string) {
    const el = document.createElement("k-table") as KTable;
    el.innerHTML = content;
    document.body.append(el);
    await el.updateComplete;
    await tick();
    return el;
}

function people(header = "") {
    return `
    <k-thead><k-tr><k-th id="name" ${header}>Name</k-th><k-th id="team">Team</k-th></k-tr></k-thead>
    <k-tbody>
        <k-tr><k-td>Ada</k-td><k-td>Platform</k-td></k-tr>
        <k-tr><k-td>Grace</k-td><k-td>Compilers</k-td></k-tr>
        <k-tr><k-td>ada</k-td><k-td>Kernel</k-td></k-tr>
    </k-tbody>`;
}

function shown(el: KTable) {
    return [...el.querySelectorAll<HTMLElement>("k-tbody k-tr")]
        .filter((row) => !row.hidden)
        .map((row) => row.querySelector("k-td")?.textContent);
}
async function set(el: KTable, id: string, name: string, value: string | null) {
    const header = el.querySelector(`#${id}`) as HTMLElement;
    if (value === null) header.removeAttribute(name);
    else header.setAttribute(name, value);
    await tick();
    await tick();
}

test("nothing is hidden without a filter", async () => {
    const el = await make(people());

    expect(shown(el)).toEqual(["Ada", "Grace", "ada"]);
});

test("filter matches text in its column and ignores case", async () => {
    const el = await make(people('filter="ADA"'));

    expect(shown(el)).toEqual(["Ada", "ada"]);
});

test("a filter only looks at its own column", async () => {
    const el = await make(people('filter="kernel"'));

    expect(shown(el)).toEqual([]);
});

test("filter:strict respects case", async () => {
    const el = await make(people('filter:strict="Ada"'));

    expect(shown(el)).toEqual(["Ada"]);
});

test("filter:regex matches part of a value, ignoring case", async () => {
    const el = await make(people('filter:regex="gra"'));

    expect(shown(el)).toEqual(["Grace"]);
});

test("filter:regex matches the whole value when anchored", async () => {
    const el = await make(people('filter:regex="^a.a$"'));

    expect(shown(el)).toEqual(["Ada", "ada"]);
});

test("filter:regex:strict respects case", async () => {
    const el = await make(people('filter:regex:strict="^a.a$"'));

    expect(shown(el)).toEqual(["ada"]);
});

test("an invalid regular expression filters nothing", async () => {
    const warn = console.warn;
    console.warn = () => {};
    const el = await make(people('filter:regex="("'));
    console.warn = warn;

    expect(shown(el)).toEqual(["Ada", "Grace", "ada"]);
});

test("changing the filter shows and hides rows again", async () => {
    const el = await make(people());
    await set(el, "name", "filter", "grace");
    expect(shown(el)).toEqual(["Grace"]);

    await set(el, "name", "filter", null);
    expect(shown(el)).toEqual(["Ada", "Grace", "ada"]);
});

test("every filter on a header must pass", async () => {
    const el = await make(people('filter="ada" filter:strict="Ada"'));

    expect(shown(el)).toEqual(["Ada"]);
});

test("filters on different columns must all pass", async () => {
    const el = await make(people('filter="ada"'));
    await set(el, "team", "filter", "kern");

    expect(shown(el)).toEqual(["ada"]);
});

test("a row hidden by the page stays hidden", async () => {
    const el = await make(people());
    el.querySelectorAll<HTMLElement>("k-tbody k-tr")[1]!.hidden = true;
    await set(el, "name", "filter", "a");
    await set(el, "name", "filter", null);

    expect(shown(el)).toEqual(["Ada", "ada"]);
});

test("a header spanning columns applies to each of them", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th colspan="2" filter="a" id="both">Both</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td>aa</k-td><k-td>ab</k-td></k-tr>
            <k-tr><k-td>aa</k-td><k-td>bb</k-td></k-tr>
        </k-tbody>`);

    expect(shown(el)).toEqual(["aa"]);
    expect(el.querySelectorAll<HTMLElement>("k-tbody k-tr")[1]?.hidden).toBe(true);
});

function bundled(header: string) {
    return `
    <k-thead><k-tr><k-th ${header}>Key</k-th><k-th>Detail</k-th></k-tr></k-thead>
    <k-tbody>
        <k-tr><k-td rowspan="2">team a</k-td><k-td>x</k-td></k-tr>
        <k-tr><k-td>y</k-td></k-tr>
        <k-tr><k-td>team b</k-td><k-td>z</k-td></k-tr>
    </k-tbody>`;
}

test("filter shows a bundle if one of its rows matches", async () => {
    const el = await make(bundled('filter="team a"'));

    expect([...el.querySelectorAll<HTMLElement>("k-tbody k-tr")].map((r) => r.hidden)).toEqual([false, false, true]);
});

test("filter:strict shows a bundle only if all of its rows match", async () => {
    const el = await make(bundled('filter:strict="team a"'));

    expect([...el.querySelectorAll<HTMLElement>("k-tbody k-tr")].map((r) => r.hidden)).toEqual([false, false, true]);
});

test("filter:strict hides a bundle with a row that does not match", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th>Key</k-th><k-th filter:strict="x">Detail</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td rowspan="2">team a</k-td><k-td>x</k-td></k-tr>
            <k-tr><k-td>y</k-td></k-tr>
            <k-tr><k-td>team b</k-td><k-td>x</k-td></k-tr>
        </k-tbody>`);

    expect([...el.querySelectorAll<HTMLElement>("k-tbody k-tr")].map((r) => r.hidden)).toEqual([true, true, false]);
});

test("filter shows a bundle that has any matching row", async () => {
    const el = await make(`
        <k-thead><k-tr><k-th>Key</k-th><k-th filter="y">Detail</k-th></k-tr></k-thead>
        <k-tbody>
            <k-tr><k-td rowspan="2">team a</k-td><k-td>x</k-td></k-tr>
            <k-tr><k-td>y</k-td></k-tr>
            <k-tr><k-td>team b</k-td><k-td>z</k-td></k-tr>
        </k-tbody>`);

    expect([...el.querySelectorAll<HTMLElement>("k-tbody k-tr")].map((r) => r.hidden)).toEqual([false, false, true]);
});

test("a passive table still applies its filters", async () => {
    const el = document.createElement("k-table") as KTable;
    el.setAttribute("data-k-passive", "");
    el.innerHTML = people('filter="grace"');
    document.body.append(el);
    await el.updateComplete;
    await tick();

    expect(shown(el)).toEqual(["Grace"]);
});

test("filters apply to sorted rows", async () => {
    const el = await make(people('sortable sort="descending" filter="ada"'));

    expect(shown(el)).toEqual(["Ada", "ada"]);
});

test("filter:strict, filter:regex and filter:regex:strict apply when set after the table has loaded", async () => {
    const el = await make(people());

    await set(el, "name", "filter:strict", "Ada");
    expect(shown(el)).toEqual(["Ada"]);

    await set(el, "name", "filter:strict", null);
    await set(el, "name", "filter:regex", "a.a");
    expect(shown(el)).toEqual(["Ada", "ada"]);

    await set(el, "name", "filter:regex", null);
    await set(el, "name", "filter:regex:strict", "a.a");
    expect(shown(el)).toEqual(["ada"]);
});
