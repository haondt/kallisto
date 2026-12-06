import { beforeEach, expect, test } from "bun:test";
import {
    ElementReferenceError,
    resolveElementReference,
    resolveElementReferences,
} from "../../src/core/dom/element-reference.ts";
import { findElementsByExtendedSelector } from "../../src/core/dom/extended-selector.ts";

beforeEach(() => {
    document.body.innerHTML = `
        <section id="outer" class="box">
            <div id="a" class="item"></div>
            <div id="origin" class="box">
                <i id="d1" class="item"></i>
                <b><i id="d2" class="item"></i></b>
            </div>
            <div id="b" class="item"></div>
            <p id="c" class="item"></p>
        </section>
        <div id="far" class="item"></div>`;
});

function find(selector: string, originId = "origin") {
    const origin = document.querySelector(`#${originId}`)!;
    return findElementsByExtendedSelector(origin, selector).map((element) => element.id);
}

test("a plain selector finds every match in the origin's tree", () => {
    expect(find(".item")).toEqual(["a", "d1", "d2", "b", "c", "far"]);
});

test("a plain selector finds only what is inside the origin when fromRoot is false", () => {
    const origin = document.querySelector("#origin")!;

    expect(findElementsByExtendedSelector(origin, ".item", false).map((element) => element.id)).toEqual(["d1", "d2"]);
    expect(findElementsByExtendedSelector(origin, ".box", false)).toEqual([]);
});

test("a keyword selector finds the same whether or not fromRoot is false", () => {
    const origin = document.querySelector("#origin")!;

    expect(findElementsByExtendedSelector(origin, "ancestor .box", false)).toEqual(
        findElementsByExtendedSelector(origin, "ancestor .box"),
    );
});

test("resolveElementReferences passes fromRoot to every selector in a list", () => {
    const origin = document.querySelector("#origin")!;

    expect(resolveElementReferences(origin, [".item", "b"], false).map((element) => element.tagName)).toEqual([
        "I",
        "I",
        "B",
    ]);
});

test("ancestor finds the nearest matching ancestor, never the origin", () => {
    expect(find("ancestor .box")).toEqual(["outer"]);
    expect(find("ancestor .item")).toEqual([]);
});

test("ancestors finds every matching ancestor, nearest first", () => {
    expect(find("ancestors *")).toEqual(["outer", "", ""]);
    expect(find("ancestors section, body")).toEqual(["outer", ""]);
});

test("parent is the parent, only when it matches", () => {
    expect(find("parent")).toEqual(["outer"]);
    expect(find("parent section")).toEqual(["outer"]);
    expect(find("parent .item")).toEqual([]);
});

test("child and children look at direct children only", () => {
    expect(find("child")).toEqual(["d1"]);
    expect(find("children")).toEqual(["d1", ""]);
    expect(find("child b")).toEqual([""]);
    expect(find("child .item")).toEqual(["d1"]);
    expect(find("children .item")).toEqual(["d1"]);
});

test("descendant and descendants search inside the origin", () => {
    expect(find("descendant .item")).toEqual(["d1"]);
    expect(find("descendants .item")).toEqual(["d1", "d2"]);
});

test("next finds the first match after the origin's subtree, and previous the nearest match before it", () => {
    expect(find("next .item")).toEqual(["b"]);
    expect(find("previous .item")).toEqual(["a"]);
    expect(find("previous .box")).toEqual([]);
});

test("bare next and previous are next * and previous *, so previous can be a sibling's last descendant", () => {
    expect(find("next")).toEqual(["b"]);
    expect(find("previous")).toEqual(["a"]);
    expect(find("previous", "b")).toEqual(["d2"]);
    expect(find("next", "c")).toEqual(["far"]);
});

test("sibling and siblings look at the origin's siblings only, in document order", () => {
    expect(find("sibling")).toEqual(["a"]);
    expect(find("siblings")).toEqual(["a", "b", "c"]);
    expect(find("sibling .item")).toEqual(["a"]);
    expect(find("siblings p")).toEqual(["c"]);
    expect(find("siblings .box")).toEqual([]);
    expect(find("sibling .missing")).toEqual([]);
});

test("senior and seniors look at the siblings before the origin, nearest first", () => {
    expect(find("senior", "c")).toEqual(["b"]);
    expect(find("seniors", "c")).toEqual(["b", "origin", "a"]);
    expect(find("senior .box", "c")).toEqual(["origin"]);
    expect(find("seniors .item", "c")).toEqual(["b", "a"]);
    expect(find("senior", "a")).toEqual([]);
});

test("junior and juniors look at the siblings after the origin", () => {
    expect(find("junior", "a")).toEqual(["origin"]);
    expect(find("juniors", "a")).toEqual(["origin", "b", "c"]);
    expect(find("junior .item", "a")).toEqual(["b"]);
    expect(find("juniors .item", "a")).toEqual(["b", "c"]);
    expect(find("junior", "c")).toEqual([]);
});

test("an only child has no siblings, and an element at the top of a shadow root does", () => {
    expect(find("siblings", "d2")).toEqual([]);
    const root = document.createElement("div").attachShadow({ mode: "open" });
    root.innerHTML = `<i id="s1"></i><i id="s2"></i><i id="s3"></i>`;
    const middle = root.querySelector("#s2")!;
    expect(findElementsByExtendedSelector(middle, "siblings").map((element) => element.id)).toEqual(["s1", "s3"]);
});

test("a keyword without a selector uses *", () => {
    expect(find("ancestor")).toEqual(["outer"]);
    expect(find("ancestors")).toEqual(["outer", "", ""]);
    expect(find("descendant")).toEqual(["d1"]);
    expect(find("descendants")).toEqual(["d1", "", "d2"]);
});

test("a keyword form that finds nothing gives no elements", () => {
    expect(find("next .missing")).toEqual([]);
    expect(find("descendant .missing")).toEqual([]);
});

test("css that isn't valid throws", () => {
    expect(() => find("next !!")).toThrow();
    expect(() => find("!!")).toThrow();
});

test("resolveElementReference throws an ElementReferenceError when nothing matches", () => {
    const origin = document.querySelector("#origin")!;
    const error = (() => {
        try {
            resolveElementReference(origin, "#nothing-here");
        } catch (e) {
            return e;
        }
    })();
    expect(error).toBeInstanceOf(ElementReferenceError);
    expect((error as ElementReferenceError).name).toBe("ElementReferenceError");
    expect((error as ElementReferenceError).origin).toBe(origin);
    expect((error as ElementReferenceError).reference).toBe("#nothing-here");
});
