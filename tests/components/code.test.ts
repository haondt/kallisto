import { afterEach, expect, test } from "bun:test";
import "../../src/components/code/code.ts";
import "../../src/components/code/default-languages.ts";
import type { KCode } from "../../src/components/code/code.ts";

afterEach(() => {
    document.body.innerHTML = "";
});

async function make(attrs: Record<string, string> = {}, content = "") {
    const el = document.createElement("k-code") as KCode;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = content;
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function code(el: KCode) {
    return el.shadowRoot!.querySelector("code")!;
}

test("highlights the element's text in the language", async () => {
    const el = await make({ language: "javascript" }, "const answer = 42");
    expect(code(el).textContent).toBe("const answer = 42");
    expect([...code(el).querySelectorAll(".token.keyword")].map((t) => t.textContent)).toEqual(["const"]);
    expect([...code(el).querySelectorAll(".token.number")].map((t) => t.textContent)).toEqual(["42"]);
});

test("shows the text as it is without a language, or with one that isn't loaded", async () => {
    for (const language of ["", "nonexistent"]) {
        const el = await make({ language }, "<b>hi</b> & bye");
        expect(code(el).textContent).toBe("<b>hi</b> & bye");
        expect(code(el).querySelector("b")).toBeNull();
    }
});

test("follows changes to the content", async () => {
    const el = await make({ language: "javascript" }, "let a");
    el.textContent = "const b";
    await new Promise((r) => setTimeout(r));
    await el.updateComplete;
    expect([...code(el).querySelectorAll(".token.keyword")].map((t) => t.textContent)).toEqual(["const"]);
});

test("the code attribute is shown instead of the element's content", async () => {
    const el = await make({ language: "markup", code: '<b class="x">hi</b>' }, "ignored");
    expect(code(el).textContent).toBe('<b class="x">hi</b>');
    expect(code(el).querySelector(".token.tag")).not.toBeNull();
    expect(code(el).querySelector("b")).toBeNull();
});

test("wrap is nowrap by default, and follows its attribute", async () => {
    const el = await make({}, "a b");
    expect(el.wrap).toBe("nowrap");
    el.setAttribute("wrap", "wrap");
    expect(el.wrap).toBe("wrap");
    el.removeAttribute("wrap");
    expect(el.wrap).toBe("nowrap");
});

test("re-highlights when its language is registered after it rendered", async () => {
    const el = await make({ language: "late-language" }, "keyword");
    expect(code(el).querySelector(".token")).toBeNull();

    const { Prism } = await import("../../src/core/prism/prism.ts");
    Prism.languages["late-language"] = { keyword: /keyword/ };
    document.dispatchEvent(new CustomEvent("k:code:language", { detail: { language: "late-language" } }));
    await el.updateComplete;

    expect(code(el).querySelector(".token.keyword")?.textContent).toBe("keyword");
});
