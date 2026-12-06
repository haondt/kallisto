import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Bun's chunk splitting may reorder side-effect-only imports, which once loaded `javascript` before the `clike` it
// extends. Build languages that depend on each other the way the package build does, and load each in a fresh process.
test("languages that depend on each other load in any chunk layout", async () => {
    const root = `${import.meta.dir}/../../src`;
    const out = await mkdtemp(join(tmpdir(), "kallisto-splitting-"));
    const names = ["typescript", "tsx", "jsx", "php", "cpp", "scss", "markdown", "javascript"];
    const build = await Bun.build({
        entrypoints: [
            `${root}/core/prism/prism.ts`,
            ...names.map((n) => `${root}/components/code/languages/${n}/index.ts`),
        ],
        root,
        outdir: out,
        format: "esm",
        splitting: true,
        target: "browser",
    });
    expect(build.success).toBe(true);

    try {
        for (const name of names) {
            const script = `
                await import(${JSON.stringify(`${out}/components/code/languages/${name}/index.js`)});
                const { Prism } = await import(${JSON.stringify(`${out}/core/prism/prism.js`)});
                console.log(JSON.stringify(typeof Prism.languages[${JSON.stringify(name)}]));
            `;
            const result = await Bun.$`bun -e ${script}`.quiet().nothrow();

            expect(result.exitCode, `${name}: ${result.stderr.toString()}`).toBe(0);
            expect(result.stdout.toString().trim()).toBe('"object"');
        }
    } finally {
        await rm(out, { recursive: true, force: true });
    }
});
