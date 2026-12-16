import { expect, test } from "bun:test";

// Kallisto's Prism is the page's global `Prism`, which is what the language scripts register into. It is set to manual,
// so Prism doesn't highlight the page's own code elements. Prism reads the page's `window.Prism` only in a browser, so the
// script is given a `window`, and exits itself, because with a `window` and no `document` Prism's core waits for
// messages as a web worker.
test("loading the languages installs Kallisto's Prism as the global, set to manual", async () => {
    const build = await Bun.build({
        entrypoints: [`${import.meta.dir}/../../src/components/code/default-languages.ts`],
        format: "iife",
        target: "browser",
    });
    expect(build.success).toBe(true);
    const bundle = await build.outputs[0]!.text();
    const script = `
        globalThis.window = globalThis;
        globalThis.Prism = { page: true };
        (function (global) { ${bundle} })(globalThis);
        Promise.resolve().then(() => console.log(JSON.stringify({
            replaced: globalThis.Prism?.page !== true,
            manual: globalThis.Prism?.manual === true,
            javascript: typeof globalThis.Prism?.languages?.javascript,
        })));
        Promise.resolve().then(() => process.exit(0));
    `;
    const out = await Bun.$`bun -e ${script}`.text();

    expect(JSON.parse(out.trim().split("\n").at(-1)!)).toEqual({
        replaced: true,
        manual: true,
        javascript: "object",
    });
});
