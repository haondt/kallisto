import { beforeEach, expect, test } from "bun:test";
import "../../../src/components/textarea-control/textarea-control.ts";
import type { KTextareaControl } from "../../../src/components/textarea-control/textarea-control.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(markup: string) {
    document.body.innerHTML = markup;
    const control = document.querySelector("k-textarea-control") as KTextareaControl;
    await control.updateComplete;
    return control.shadowRoot!.querySelector("textarea")!;
}

test("turns autocorrect and spellcheck off by default", async () => {
    const textarea = await mount("<k-textarea-control></k-textarea-control>");

    expect(textarea.getAttribute("autocorrect")).toBe("off");
    expect(textarea.getAttribute("spellcheck")).toBe("false");
    expect(textarea.hasAttribute("autocapitalize")).toBe(false);
});

test("passes on the host's text hints in place of the defaults", async () => {
    const textarea = await mount(
        '<k-textarea-control autocorrect="on" spellcheck="true" autocapitalize="words"></k-textarea-control>',
    );

    expect(textarea.getAttribute("autocorrect")).toBe("on");
    expect(textarea.getAttribute("spellcheck")).toBe("true");
    expect(textarea.getAttribute("autocapitalize")).toBe("words");
});
