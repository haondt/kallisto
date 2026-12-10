import { beforeEach, expect, test } from "bun:test";
import {
    assignMissingIds,
    collectEntries,
    findCurrentIndex,
    getLevelOf,
    getReadingLine,
    resolveTableTextFor,
} from "../../src/components/toc/entries.ts";

beforeEach(() => {
    document.body.innerHTML = "";
});

function mount(content: string) {
    document.body.innerHTML = `<div id="doc">${content}</div>`;
    return document.querySelector("#doc")!;
}

function depths(source: Element, flat: string | null, nested: string | null = null) {
    return collectEntries(source, flat, nested).map(({ text, depth }) => [text, depth]);
}

test("a heading's level is the number in its tag", () => {
    const source = mount("<h2>A</h2><h6>B</h6>");

    expect(getLevelOf(source.querySelector("h2")!)).toBe(2);
    expect(getLevelOf(source.querySelector("h6")!)).toBe(6);
});

test("data-k-toc-level sets the level over the tag, and an invalid one is ignored", () => {
    const source = mount(
        `<h2 data-k-toc-level="5">A</h2><h3 data-k-toc-level="x">B</h3><div data-k-toc-level="1"></div>`,
    );

    expect(getLevelOf(source.querySelector("h2")!)).toBe(5);
    expect(getLevelOf(source.querySelector("h3")!)).toBe(3);
    expect(getLevelOf(source.querySelector("div")!)).toBe(1);
});

test("a section's level follows its variant, and a label section or other element is deeper than any level", () => {
    const source = mount(`
        <k-section variant="title"></k-section>
        <k-section variant="subtitle"></k-section>
        <k-section></k-section>
        <k-section variant="label"></k-section>
        <p></p>`);
    const [title, subtitle, plain, label, other] = [...source.children];

    expect(getLevelOf(title!)).toBe(1);
    expect(getLevelOf(subtitle!)).toBe(2);
    expect(getLevelOf(plain!)).toBe(2);
    expect(getLevelOf(label!)).toBe(Number.POSITIVE_INFINITY);
    expect(getLevelOf(other!)).toBe(Number.POSITIVE_INFINITY);
});

test("text is the label, else the element's own text", () => {
    const source = mount(`<h2> Layout </h2><k-section label="Usage">long body</k-section>`);

    expect(resolveTableTextFor(source.querySelector("h2")!)).toBe("Layout");
    expect(resolveTableTextFor(source.querySelector("k-section")!)).toBe("Usage");
});

test("a section's text is its slotted label, not its content", () => {
    const source = mount(
        `<k-section link><k-code slot="label">&lt;k-thead&gt;</k-code><p>A group of rows.</p></k-section>
        <k-section label="Attribute" link><k-code slot="label">Slot</k-code>body</k-section>`,
    );
    const [slotted, both] = [...source.querySelectorAll("k-section")];

    expect(resolveTableTextFor(slotted!)).toBe("<k-thead>");
    expect(resolveTableTextFor(both!)).toBe("Slot");
});

test("flat entries are as deep as their rank among the distinct levels", () => {
    const source = mount("<h3>A</h3><h5>B</h5><h3>C</h3>");

    expect(depths(source, "h3, h5")).toEqual([
        ["A", 0],
        ["B", 1],
        ["C", 0],
    ]);
});

test("a flat element with no level is deeper than every level", () => {
    const source = mount(`<h2>A</h2><p class="note">B</p><h3>C</h3>`);

    expect(depths(source, "h2, h3, .note")).toEqual([
        ["A", 0],
        ["B", 2],
        ["C", 1],
    ]);
});

test("nested entries are as deep as the matching elements they sit inside", () => {
    const source = mount(`
        <k-section label="A"><k-section label="B"><k-section label="C"></k-section></k-section></k-section>
        <k-section label="D"></k-section>`);

    expect(depths(source, null, "k-section[label]")).toEqual([
        ["A", 0],
        ["B", 1],
        ["C", 2],
        ["D", 0],
    ]);
});

test("a flat entry inside nested ones is as deep as they are, plus its rank", () => {
    const source = mount(`
        <h2>Before</h2>
        <k-section label="Outer">
            <k-section label="Inner"><h2>Heading</h2><h3>Smaller</h3></k-section>
        </k-section>`);

    expect(depths(source, "h2, h3", "k-section[label]")).toEqual([
        ["Before", 0],
        ["Outer", 0],
        ["Inner", 1],
        ["Heading", 2],
        ["Smaller", 3],
    ]);
});

test("an element both selectors find is listed once, as deep as it is nested", () => {
    const source = mount(`<k-section label="A"><k-section label="B"></k-section></k-section>`);

    expect(depths(source, "k-section[label]", "k-section[label]")).toEqual([
        ["A", 0],
        ["B", 1],
    ]);
});

test("only elements inside the source are listed, in document order", () => {
    document.body.innerHTML = `<h2>Outside</h2><div id="doc"><h2>One</h2><h2>Two</h2></div><h2>After</h2>`;
    const source = document.querySelector("#doc")!;

    expect(depths(source, "h2")).toEqual([
        ["One", 0],
        ["Two", 0],
    ]);
});

test("no selectors list nothing, and a selector that matches nothing lists nothing", () => {
    const source = mount("<h2>A</h2>");

    expect(collectEntries(source, null, null)).toEqual([]);
    expect(collectEntries(source, "h4", null)).toEqual([]);
});

test("missing ids are made from the text, and existing ones and empty text are left alone", () => {
    const source = mount(`<h2 id="custom">A</h2><h2>Two words</h2><h2></h2>`);

    assignMissingIds([...source.querySelectorAll("h2")]);

    expect([...source.querySelectorAll("h2")].map((heading) => heading.id)).toEqual(["custom", "two-words", ""]);
});

test("the reading line is 30% down the visible area", () => {
    expect(getReadingLine({ top: 100, bottom: 600 })).toBe(250);
});

test("the current entry is the last one at or above the line, else the first", () => {
    expect(findCurrentIndex([-200, 50, 400], 100)).toBe(1);
    expect(findCurrentIndex([-200, 50, 400], 50)).toBe(1);
    expect(findCurrentIndex([120, 300], 100)).toBe(0);
    expect(findCurrentIndex([], 100)).toBe(0);
});
