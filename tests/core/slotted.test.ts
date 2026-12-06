import { beforeEach, expect, test } from "bun:test";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../src/core/base/element.ts";

@customElement("slotted-test")
class SlottedTest extends KallistoElement {
    child(name: string) {
        return this.getSlotted(name);
    }
    has(name: string) {
        return this.hasSlotted(name);
    }
}

beforeEach(() => {
    document.body.innerHTML = "";
});

function mount(html: string) {
    document.body.innerHTML = html;
    return document.querySelector("slotted-test") as SlottedTest;
}

test("it finds the direct child that fills the slot", () => {
    const el = mount(`<slotted-test><b slot="label" id="a"></b><i></i></slotted-test>`);

    expect(el.child("label")?.id).toBe("a");
    expect(el.has("label")).toBe(true);
});

test("it is null when nothing fills the slot", () => {
    const el = mount(`<slotted-test><i></i></slotted-test>`);

    expect(el.child("label")).toBeNull();
    expect(el.has("label")).toBe(false);
});

test("a nested element's slotted child doesn't count", () => {
    const el = mount(
        `<slotted-test><div><b slot="label"></b></div><slotted-test><b slot="label" id="inner"></b></slotted-test></slotted-test>`,
    );

    expect(el.child("label")).toBeNull();
    expect(el.has("label")).toBe(false);
});
