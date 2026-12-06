import { expect, test } from "bun:test";
import { blend } from "../../src/core/scroll/blend.ts";

function text(selector: string, options?: Parameters<typeof blend>[1]) {
    return blend(selector, options).cssText.replace(/\s+/g, " ");
}

test("sticks to the top by default, with the top clip-path and no margin", () => {
    const css = text(":host([sticky])");

    expect(css).toContain(":host([sticky]) {");
    expect(css).toContain("position: sticky; top: 0;");
    expect(css).toContain("clip-path: var(--k-blend-clip-path);");
    expect(css).not.toContain("margin");
});

test("a bottom edge sticks to the bottom with the bottom clip-path", () => {
    const css = text(":host", { edge: "bottom" });

    expect(css).toContain("bottom: 0;");
    expect(css).toContain("clip-path: var(--k-blend-clip-path-bottom);");
});

test("margin keeps a blend height of room on the side away from the edge", () => {
    expect(text(":host", { margin: true })).toContain("margin-bottom: var(--k-blend-height);");
    expect(text(":host", { edge: "bottom", margin: true })).toContain("margin-top: var(--k-blend-height);");
});

// inset() takes at most four values: top, right, bottom, left. More makes the whole clip-path invalid.
test("the blend clip-paths are valid insets", async () => {
    const css = await Bun.file(`${import.meta.dir}/../../src/styles/lib/variables/components/blend.css`).text();
    for (const token of ["--k-blend-clip-path", "--k-blend-clip-path-bottom"]) {
        const value = css
            .match(new RegExp(`${token}:\\s*inset\\(((?:[^()]|\\([^)]*\\))*)\\)`))?.[1]
            ?.replace(/var\([^)]*\)/g, "x");
        expect(value?.trim().split(/\s+/).length).toBeLessThanOrEqual(4);
    }
});
