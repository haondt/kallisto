import { beforeEach, expect, test } from "bun:test";
import "../../src/components/hr/hr.ts";
import "../../src/components/menu-item/menu-item.ts";
import "../../src/components/table/table.ts";
import type { KallistoElement } from "../../src/core/base/element.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

const ROLES = {
    "k-table": "table",
    "k-hr": "separator",
    "k-menu-item": "menuitem",
} as const;

for (const [tag, role] of Object.entries(ROLES)) {
    test(`${tag} gets its role back when a morph strips it`, async () => {
        const element = document.createElement(tag) as KallistoElement;
        document.body.append(element);
        await element.updateComplete;
        expect(element.getAttribute("role")).toBe(role);

        element.removeAttribute("role");
        element.reconnectedCallback();

        expect(element.getAttribute("role")).toBe(role);
    });
}

const TABLE_ROLES = {
    "k-thead": "rowgroup",
    "k-tbody": "rowgroup",
    "k-tr": "row",
    "k-th": "columnheader",
    "k-td": "cell",
} as const;

async function mountTable(rowAttributes = "") {
    document.body.innerHTML = `<k-table>
        <k-thead><k-tr ${rowAttributes}><k-th sortable>N</k-th></k-tr></k-thead>
        <k-tbody><k-tr><k-td>x</k-td></k-tr></k-tbody>
    </k-table>`;
    const table = document.querySelector("k-table") as KallistoElement;
    await table.updateComplete;
    await new Promise((resolve) => setTimeout(resolve));
    return table;
}

for (const [tag, role] of Object.entries(TABLE_ROLES)) {
    test(`${tag} gets its role back when a morph strips it`, async () => {
        const table = await mountTable();
        const element = table.querySelector(tag) as HTMLElement;
        expect(element.getAttribute("role")).toBe(role);

        element.removeAttribute("role");
        table.reconnectedCallback();

        expect(element.getAttribute("role")).toBe(role);
    });
}

test("an author's own role is left alone", async () => {
    const table = await mountTable('role="presentation"');

    table.reconnectedCallback();

    expect(table.querySelector("k-tr")?.getAttribute("role")).toBe("presentation");
});

test("a sortable column header gets aria-sort back", async () => {
    const table = await mountTable();
    const header = table.querySelector("k-th") as HTMLElement;
    expect(header.getAttribute("aria-sort")).toBe("none");

    header.removeAttribute("aria-sort");
    table.reconnectedCallback();

    expect(header.getAttribute("aria-sort")).toBe("none");
});

test("a menu item is focusable again, whichever way the focus is asked for", async () => {
    const item = document.createElement("k-menu-item") as KallistoElement;
    document.body.append(item);
    await item.updateComplete;
    item.removeAttribute("tabindex");

    item.focus();

    expect(item.getAttribute("tabindex")).toBe("-1");
});
