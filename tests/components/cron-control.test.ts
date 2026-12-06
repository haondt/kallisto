import { beforeEach, expect, test } from "bun:test";
import "../../src/components/cron-control/cron-control.ts";
import type { KCronControl } from "../../src/components/cron-control/cron-control.ts";
import "../../src/components/text-control/text-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup = `<k-cron-control></k-cron-control>`) {
    document.body.innerHTML = markup;
    const control = document.body.querySelector("k-cron-control") as KCronControl;
    await control.updateComplete;
    const inner = control.shadowRoot!.querySelector<KTextControl>("k-text-control")!;
    await inner.updateComplete;
    return { control, inner };
}

function type(inner: KTextControl, text: string) {
    inner.value = text;
    inner.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
}

test("an alias is written out when the user finishes", async () => {
    const { control, inner } = await mount();
    type(inner, "@daily");
    control.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    expect(control.value).toBe("0 0 * * *");
});

test("the expression it submits is the normalized one, and a bad one is a problem", async () => {
    const { control, inner } = await mount();
    type(inner, "*/5  * * * *");
    expect(control.schedule?.text).toBe("*/5 * * * *");
    type(inner, "banana");
    await control.updateComplete;
    expect(control.schedule).toBeNull();
    expect(control.problems.map((p) => p.flag)).toEqual(["badInput"]);
});
