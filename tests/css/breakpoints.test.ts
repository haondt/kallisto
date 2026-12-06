import { expect, test } from "bun:test";
import { withBreakpoints } from "../../scripts/css/breakpoints.ts";

test("replaces a named breakpoint inside @media", () => {
    expect(withBreakpoints("@media screen and (-k-breakpoint: lte-s) { .a {} }")).toBe(
        "@media screen and (max-width: 768px) { .a {} }",
    );
});

test("composes with other conditions", () => {
    expect(withBreakpoints("@media screen and (-k-breakpoint: gte-m) and (orientation: landscape) {}")).toBe(
        "@media screen and (min-width: 769px) and (orientation: landscape) {}",
    );
});

test("leaves everything else alone", () => {
    const css =
        ".a { width: var(--k-breakpoint); } @media (breakpoint: lte-s) { .b {} } @media (prefers-color-scheme: dark) { .c {} }";
    expect(withBreakpoints(css)).toBe(css);
});

test("rejects an unknown name", () => {
    expect(() => withBreakpoints("@media (-k-breakpoint: nope) {}")).toThrow(/Unknown breakpoint "nope"/);
});
