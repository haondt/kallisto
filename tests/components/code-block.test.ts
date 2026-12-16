import { beforeEach, expect, test } from "bun:test";
import "../../src/components/code-block/code-block.ts";
import type { KCodeBlock } from "../../src/components/code-block/code-block.ts";
import type { KIconButton } from "../../src/components/icon-button/icon-button.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(attributes: string, code: string) {
    document.body.innerHTML = `<k-code-block ${attributes}></k-code-block>`;
    const el = document.querySelector("k-code-block") as KCodeBlock;
    el.code = code;
    await el.updateComplete;
    return el;
}

test("whitespace is trimmed from both ends by default", async () => {
    expect((await mount('trim:margin=""', "\n  a\n  b  \n")).source).toBe("a\n  b");
});

test("an empty trim keeps the code as written", async () => {
    expect((await mount('trim="" trim:margin=""', "\n a \n")).source).toBe("\n a \n");
});

test("trim takes the characters to remove", async () => {
    expect((await mount('trim="!-"', "-!a b!-")).source).toBe("a b");
});

test("trim:start and trim:end override trim for their end", async () => {
    expect((await mount('trim:start="" trim:margin=""', "  a  ")).source).toBe("  a");
    expect((await mount('trim:end="" trim:margin=""', "  a  ")).source).toBe("a  ");
    expect((await mount('trim="a" trim:start=" " trim:margin=""', "  a  ")).source).toBe("a  ");
});

test("the shared indentation is removed by default, before trim", async () => {
    expect((await mount("", "\n    a\n      b\n    ")).source).toBe("a\n  b");
});

test("trim:margin takes the characters of the margin", async () => {
    expect((await mount('trim:margin="#!" trim=""', "#!!# a\n!!## b")).source).toBe(" a\n b");
});

test("an empty trim:margin leaves the margin alone", async () => {
    expect((await mount('trim:margin="" trim=""', "  a\n   b")).source).toBe("  a\n   b");
});

test("a label puts a header above the code and moves the controls into it", async () => {
    const el = await mount('label="a.js" controls="copy"', "x");
    const header = el.shadowRoot?.querySelector(".header");
    expect(header?.querySelector("slot")?.textContent).toBe("a.js");
    expect(header?.querySelector(".controls")).not.toBeNull();
    expect(el.shadowRoot?.querySelector(".in-corner")).toBeNull();
});

test("the label slot overrides the label attribute", async () => {
    document.body.innerHTML = '<k-code-block label="attr" code="x"><b slot="label">slot</b></k-code-block>';
    const el = document.querySelector("k-code-block") as KCodeBlock;
    await el.updateComplete;
    const slot = el.shadowRoot?.querySelector("slot[name=label]") as HTMLSlotElement;
    expect(slot.assignedElements()[0]?.textContent).toBe("slot");
});

test("slotted label text is not part of the code", async () => {
    document.body.innerHTML = '<k-code-block><b slot="label">title</b>a = 1</k-code-block>';
    const el = document.querySelector("k-code-block") as KCodeBlock;
    await el.updateComplete;
    expect(el.source).toBe("a = 1");
});

test("without a label the controls stay in the corner", async () => {
    const el = await mount('controls="copy"', "x");
    expect(el.shadowRoot?.querySelector(".header")).toBeNull();
    expect(el.shadowRoot?.querySelector(".in-corner")).not.toBeNull();
});

test("label:filename is the label in a monospace style, in place of label", async () => {
    const el = await mount('label="plain" label:filename="a.js"', "x");
    const label = el.shadowRoot?.querySelector(".label");
    expect(label?.textContent?.trim()).toBe("a.js");
    expect(label?.classList.contains("filename")).toBe(true);
});

test("the wrap button toggles wrap", async () => {
    const el = await mount('controls="wrap"', "x");
    expect(el.wrap).toBe("nowrap");
    const iconButton = el.shadowRoot?.querySelector(".wrap") as KIconButton;
    await iconButton.updateComplete;
    const button = iconButton.shadowRoot?.querySelector("k-button") as HTMLElement & {
        updateComplete: Promise<boolean>;
    };
    await button.updateComplete;
    button.shadowRoot?.querySelector("button")?.click();
    await el.updateComplete;
    expect(el.wrap).toBe("wrap");
    expect(el.getAttribute("wrap")).toBe("wrap");
});

test("the word none is a plain set of characters", async () => {
    expect((await mount('trim="none"', "nonea one")).source).toBe("a ");
});
