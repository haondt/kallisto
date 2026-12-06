import { expect, test } from "bun:test";
import { FADING_ATTRIBUTE, fade } from "../../src/core/scroll/edge-fade.ts";

const FADING_MAIN = `main[${FADING_ATTRIBUTE}]`;

function text(selector: string, axis?: "x" | "y") {
    return fade(selector, axis).cssText.replace(/\s+/g, " ");
}

test("fades down the page for a vertical scroller, across it for a horizontal one", () => {
    expect(text(FADING_MAIN)).toContain(`${FADING_MAIN} {`);
    expect(text(FADING_MAIN)).toContain("linear-gradient(var(--_fade-to, to bottom),");
    expect(text(`div[${FADING_ATTRIBUTE}]`, "x")).toContain("linear-gradient(var(--_fade-to, to right),");
});

test("each edge fades by the fade size only while its flag is set", () => {
    const css = text(FADING_MAIN);

    expect(css).toContain("calc(var(--k-fade-size) * var(--_fade-start, 0))");
    expect(css).toContain("calc(100% - var(--k-fade-size) * var(--_fade-end, 0))");
    expect(css).toContain("-webkit-mask-image");
});
