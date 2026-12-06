import { beforeEach, expect, test } from "bun:test";
import "../../src/components/table/table.ts";
import type { KTable } from "../../src/components/table/table.ts";
import "../../src/components/tbody/tbody.ts";
import "../../src/components/td/td.ts";
import "../../src/components/th/th.ts";
import "../../src/components/thead/thead.ts";
import "../../src/components/tr/tr.ts";
import { CELL_PROPERTIES } from "../../src/components/td/cell-properties.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function make(content: string) {
    const el = document.createElement("k-table") as KTable;
    el.innerHTML = content;
    document.body.append(el);
    await el.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    return el;
}

function readWraps(table: KTable) {
    return [...table.querySelectorAll<HTMLElement>("k-th, k-td")].map((cell) =>
        cell.style.getPropertyValue(CELL_PROPERTIES.wrap),
    );
}

test("a header with wrap=nowrap keeps its whole column on one line", async () => {
    const table = await make(`
        <k-thead><k-tr><k-th wrap="nowrap">A</k-th><k-th>B</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>1</k-td><k-td>2</k-td></k-tr></k-tbody>`);

    expect(readWraps(table)).toEqual(["nowrap", "", "nowrap", ""]);
});

test("a header spanning columns keeps all of them on one line", async () => {
    const table = await make(`
        <k-thead><k-tr><k-th wrap="nowrap" colspan="2">A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>1</k-td><k-td>2</k-td></k-tr></k-tbody>`);

    expect(readWraps(table)).toEqual(["nowrap", "nowrap", "nowrap"]);
});

test("wrap=wrap on a header leaves its column to wrap", async () => {
    const table = await make(`
        <k-thead><k-tr><k-th wrap="wrap">A</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>1</k-td></k-tr></k-tbody>`);

    expect(readWraps(table)).toEqual(["", ""]);
});
