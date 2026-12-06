import { beforeEach, expect, test } from "bun:test";
import "../../src/components/number-control/number-control.ts";
import type { KNumberControl } from "../../src/components/number-control/number-control.ts";
import "../../src/components/text-control/text-control.ts";
import type { KTextControl } from "../../src/components/text-control/text-control.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup: string) {
    document.body.innerHTML = markup;
    const control = document.body.querySelector("k-number-control") as KNumberControl;
    await control.updateComplete;
    const inner = control.shadowRoot!.querySelector<KTextControl>("k-text-control")!;
    await inner.updateComplete;
    return { control, inner };
}

function type(inner: KTextControl, text: string) {
    inner.value = text;
    inner.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
}

test("the text is rounded to its decimals when the user finishes", async () => {
    const { control, inner } = await mount(`<k-number-control decimals="1"></k-number-control>`);
    type(inner, "3.14159");
    control.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, composed: true }));
    expect(control.value).toBe("3.1");
});

test("the number is read from the typed text, in the base unit, and bad text is a problem", async () => {
    const { control, inner } = await mount(`<k-number-control type="si-bytes"></k-number-control>`);
    type(inner, "2K");
    expect(control.valueAsNumber).toBe(2000);
    type(inner, "banana");
    await control.updateComplete;
    expect(Number.isNaN(control.valueAsNumber)).toBe(true);
    expect(control.problems.length).toBe(1);
});

test("the text is a problem outside its min and max", async () => {
    const { control, inner } = await mount(`<k-number-control min="2" max="5"></k-number-control>`);
    type(inner, "1");
    await control.updateComplete;
    expect(control.problems.map((p) => p.flag)).toEqual(["rangeUnderflow"]);
    type(inner, "9");
    await control.updateComplete;
    expect(control.problems.map((p) => p.flag)).toEqual(["rangeOverflow"]);
});

test("the on-screen keyboard follows what the control accepts", async () => {
    const { inner: whole } = await mount(`<k-number-control min="0" decimals="0"></k-number-control>`);
    expect(whole.inputmode).toBe("numeric");
    const { inner: signed } = await mount(`<k-number-control></k-number-control>`);
    expect(signed.inputmode).toBe("text");
});

test("a unit shows after the number", async () => {
    const { control } = await mount(`<k-number-control type="mass" unit="kg"></k-number-control>`);
    expect(control.shadowRoot!.querySelector(".suffix")?.textContent).toBe("kg");
});
