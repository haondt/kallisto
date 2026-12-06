import { expect, test } from "bun:test";

// Prism's core assigns a global `Prism` when it runs somewhere with a `global`, and Bun's browser bundles provide one.
// Bundle the languages as a browser would load them, give the bundle a `global`, and check that a `Prism` the page
// already has is left alone.
test("loading the languages leaves the page's own global Prism in place", async () => {
    const build = await Bun.build({
        entrypoints: [`${import.meta.dir}/../../src/components/code/default-languages.ts`],
        format: "iife",
        target: "browser",
    });
    expect(build.success).toBe(true);
    const bundle = await build.outputs[0]!.text();
    const script = `
        globalThis.Prism = { page: true };
        (function (global) { ${bundle} })(globalThis);
        Promise.resolve().then(() => console.log(JSON.stringify({ mine: globalThis.Prism?.page === true })));
    `;
    const out = await Bun.$`bun -e ${script}`.text();

    expect(JSON.parse(out.trim().split("\n").at(-1)!)).toEqual({ mine: true });
});
