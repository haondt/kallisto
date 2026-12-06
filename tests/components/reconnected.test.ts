import { beforeEach, expect, test } from "bun:test";
import "../../src/components/hr/hr.ts";
import "../../src/components/menu-item/menu-item.ts";
import "../../src/components/table/table.ts";
import "../../src/components/tbody/tbody.ts";
import "../../src/components/td/td.ts";
import "../../src/components/th/th.ts";
import "../../src/components/thead/thead.ts";
import "../../src/components/tr/tr.ts";
import type { KallistoElement } from "../../src/core/base/element.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

const ROLES = {
    "k-table": "table",
    "k-thead": "rowgroup",
    "k-tbody": "rowgroup",
    "k-tr": "row",
    "k-th": "columnheader",
    "k-td": "cell",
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

test("an author's own role is left alone", () => {
    const row = document.createElement("k-tr");
    row.setAttribute("role", "presentation");
    document.body.append(row);

    row.reconnectedCallback();

    expect(row.getAttribute("role")).toBe("presentation");
});

test("a sortable column header gets aria-sort back", async () => {
    const header = document.createElement("k-th") as HTMLElement & {
        sortable: boolean;
        updateComplete: Promise<boolean>;
    };
    header.setAttribute("sortable", "");
    document.body.append(header);
    await header.updateComplete;
    expect(header.getAttribute("aria-sort")).toBe("none");

    header.removeAttribute("aria-sort");
    (header as unknown as KallistoElement).reconnectedCallback();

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
