import { beforeEach, expect, test } from "bun:test";
import "../../src/components/toc/toc.ts";
import { TOC_STATES } from "../../src/components/toc/states.ts";
import type { KToc } from "../../src/components/toc/toc.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

async function mount(content: string, attributes = `for="#doc" headings:flat="h2, h3"`) {
    document.body.innerHTML = `<k-toc ${attributes}></k-toc><article id="doc">${content}</article>`;
    const toc = document.querySelector("k-toc") as KToc;
    await toc.updateComplete;
    return toc;
}

function links(toc: KToc) {
    return [...toc.shadowRoot!.querySelectorAll("a")].map((link) => ({
        href: link.getAttribute("href"),
        text: link.textContent,
        depth: link.style.getPropertyValue("--_depth").trim(),
        current: link.hasAttribute("aria-current"),
    }));
}

async function settle(toc: KToc) {
    await Bun.sleep(30);
    await toc.updateComplete;
}

function placeHeadings(tops: number[]) {
    for (const [index, heading] of [...document.querySelectorAll("#doc h2")].entries()) {
        heading.getBoundingClientRect = () => ({ top: tops[index]! }) as DOMRect;
    }
}

test("links each heading, indented by its level", async () => {
    const toc = await mount("<h2>Layout</h2><h3>Targets</h3><h2>Inputs</h2>");

    expect(links(toc).map(({ href, text, depth }) => ({ href, text, depth }))).toEqual([
        { href: "#layout", text: "Layout", depth: "0" },
        { href: "#targets", text: "Targets", depth: "1" },
        { href: "#inputs", text: "Inputs", depth: "0" },
    ]);
});

test("gives a heading without an id one made from its text, and keeps the ones it has", async () => {
    const toc = await mount(`<h2 id="custom">A</h2><h2>Two words</h2>`);

    expect(links(toc).map((link) => link.href)).toEqual(["#custom", "#two-words"]);
    expect(document.querySelectorAll("#doc h2")[1]!.id).toBe("two-words");
});

test("headings:nested lists sections, indented by how they are inside each other", async () => {
    const toc = await mount(
        `<k-section label="Usage"><k-section label="Disabled"></k-section></k-section>`,
        `for="#doc" headings:nested`,
    );

    expect(links(toc).map(({ text, depth }) => ({ text, depth }))).toEqual([
        { text: "Usage", depth: "0" },
        { text: "Disabled", depth: "1" },
    ]);
});

test("headings:flat with no value lists the sections with a label", async () => {
    const toc = await mount(`<h2>Skipped</h2><k-section label="Usage"></k-section>`, `for="#doc" headings:flat`);

    expect(links(toc).map((link) => link.text)).toEqual(["Usage"]);
});

test("lists nothing without a headings attribute, or when nothing matches", async () => {
    expect((await mount("<h2>A</h2>", `for="#doc"`)).shadowRoot!.querySelector("k-lite-frame")).toBeNull();
    expect((await mount("<p>text</p>")).shadowRoot!.querySelector("k-lite-frame")).toBeNull();
});

test("only lists what is inside the element it is for", async () => {
    document.body.innerHTML = `<h2>Outside</h2><k-toc for="#doc" headings:flat="h2"></k-toc><article id="doc"><h2>Inside</h2></article>`;
    const toc = document.querySelector("k-toc") as KToc;
    await toc.updateComplete;

    expect(links(toc).map((link) => link.text)).toEqual(["Inside"]);
});

test("follows changes to the content", async () => {
    const toc = await mount("<h2>One</h2>");

    document.querySelector("#doc")!.innerHTML = "<h2>Two</h2><h2>Three</h2>";
    await settle(toc);

    expect(links(toc).map((link) => link.text)).toEqual(["Two", "Three"]);
});

test("follows a change to a heading's text", async () => {
    const toc = await mount("<h2>Before</h2>");

    document.querySelector("#doc h2")!.textContent = "After";
    await settle(toc);

    expect(links(toc).map((link) => link.text)).toEqual(["After"]);
});

test("lists the content once the element it is for appears", async () => {
    document.body.innerHTML = `<k-toc for="#late" headings:flat="h2"></k-toc>`;
    const toc = document.querySelector("k-toc") as KToc;
    await toc.updateComplete;
    expect(toc.shadowRoot!.querySelector("k-lite-frame")).toBeNull();

    document.body.insertAdjacentHTML("beforeend", `<article id="late"><h2>Here</h2></article>`);
    await settle(toc);

    expect(links(toc).map((link) => link.text)).toEqual(["Here"]);
});

test("looks again when the element it is for is swapped for a new one", async () => {
    const toc = await mount("<h2>Old</h2>");

    document
        .querySelector("#doc")!
        .replaceWith(Object.assign(document.createElement("article"), { id: "doc", innerHTML: "<h2>New</h2>" }));
    toc.swapCompletedCallback();
    await settle(toc);

    expect(links(toc).map((link) => link.text)).toEqual(["New"]);
});

test("looks again when the element it is for is replaced or removed, with no swap", async () => {
    const toc = await mount("<h2>Old</h2>");

    document
        .querySelector("#doc")!
        .replaceWith(Object.assign(document.createElement("article"), { id: "doc", innerHTML: "<h2>New</h2>" }));
    await settle(toc);
    expect(links(toc).map((link) => link.text)).toEqual(["New"]);

    document.querySelector("#doc")!.remove();
    await settle(toc);
    expect(toc.shadowRoot!.querySelector("k-lite-frame")).toBeNull();

    document.body.insertAdjacentHTML("beforeend", `<article id="doc"><h2>Back</h2></article>`);
    await settle(toc);
    expect(links(toc).map((link) => link.text)).toEqual(["Back"]);
});

test("looks again when for changes", async () => {
    document.body.innerHTML = `<k-toc for="#one" headings:flat="h2"></k-toc><div id="one"><h2>One</h2></div><div id="two"><h2>Two</h2></div>`;
    const toc = document.querySelector("k-toc") as KToc;
    await toc.updateComplete;

    toc.setAttribute("for", "#two");
    await toc.updateComplete;

    expect(links(toc).map((link) => link.text)).toEqual(["Two"]);
});

test("the label shows above the list, and without one nothing does", async () => {
    const without = await mount("<h2>A</h2>");
    expect(without.shadowRoot!.querySelector(".label")).toBeNull();

    const labelled = await mount("<h2>A</h2>", `for="#doc" headings:flat="h2" label="On this page"`);
    expect(labelled.shadowRoot!.querySelector(".label")!.textContent).toBe("On this page");
});

test("marks the entry being read, and moves the mark as the page scrolls", async () => {
    const toc = await mount("<h2>A</h2><h2>B</h2><h2>C</h2>");
    placeHeadings([-600, 50, 900]);

    window.dispatchEvent(new Event("scroll"));
    await settle(toc);
    expect(links(toc).map((link) => link.current)).toEqual([false, true, false]);

    placeHeadings([-1200, -500, 40]);
    window.dispatchEvent(new Event("scroll"));
    await settle(toc);
    expect(links(toc).map((link) => link.current)).toEqual([false, false, true]);
});

test("stops following the content once it is disconnected, and follows it again when connected", async () => {
    const toc = await mount("<h2>One</h2>");
    toc.remove();

    document.querySelector("#doc")!.innerHTML = "<h2>Two</h2>";
    await Bun.sleep(30);
    expect(toc.isUpdatePending).toBe(false);

    document.body.prepend(toc);
    await settle(toc);
    expect(links(toc).map((link) => link.text)).toEqual(["Two"]);
});

test("is in the empty state while it lists nothing, and leaves it once it does", async () => {
    const toc = await mount("<p>text</p>");
    expect(toc.elementInternals.states.has(TOC_STATES.empty)).toBe(true);

    document.querySelector("#doc")!.innerHTML = "<h2>Now</h2>";
    await settle(toc);

    expect(toc.elementInternals.states.has(TOC_STATES.empty)).toBe(false);
});
