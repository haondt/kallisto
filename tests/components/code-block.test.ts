import { beforeEach, expect, test } from "bun:test";
import "../../src/components/code-block/code-block.ts";
import type { KCodeBlock } from "../../src/components/code-block/code-block.ts";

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
    expect((await mount('trim:margin="none"', "\n  a\n  b  \n")).source).toBe("a\n  b");
});

test("trim set to none keeps the code as written", async () => {
    expect((await mount('trim="none" trim:margin="none"', "\n a \n")).source).toBe("\n a \n");
});

test("trim takes the characters to remove", async () => {
    expect((await mount('trim="!-"', "-!a b!-")).source).toBe("a b");
});

test("trim:start and trim:end override trim for their end", async () => {
    expect((await mount('trim:start="none" trim:margin="none"', "  a  ")).source).toBe("  a");
    expect((await mount('trim="none" trim:end trim:margin="none"', "  a  ")).source).toBe("  a");
});

test("the shared indentation is removed by default, before trim", async () => {
    expect((await mount("", "\n    a\n      b\n    ")).source).toBe("a\n  b");
});

test("trim:margin takes the characters of the margin", async () => {
    expect((await mount('trim:margin="#!" trim="none"', "#!!# a\n!!## b")).source).toBe(" a\n b");
});

test("trim:margin set to none does nothing", async () => {
    expect((await mount('trim:margin="none" trim="none"', "  a\n   b")).source).toBe("  a\n   b");
});
