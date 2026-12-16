import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { generateLanguages, globalPrismPlugin } from "../../scripts/prism-languages.ts";

const root = `${import.meta.dir}/../../src`;

async function run(script: string) {
    const out = await Bun.$`bun -e ${script}`.text();
    return JSON.parse(out.trim().split("\n").at(-1)!);
}

// The script for a page without a bundler is built as the package build does, and loaded the way a page would: after Kallisto's Prism,
// or before it.
async function buildBundles() {
    await generateLanguages();
    const dir = await mkdtemp(join(tmpdir(), "kallisto-standalone-"));
    const kallisto = await Bun.build({
        entrypoints: [`${root}/components/code/default-languages.ts`],
        outdir: dir,
        format: "iife",
        target: "browser",
        naming: "kallisto.js",
    });
    const language = await Bun.build({
        entrypoints: [`${root}/components/code/languages/typescript/index.ts`],
        outdir: dir,
        format: "iife",
        target: "browser",
        naming: "typescript.js",
        plugins: [globalPrismPlugin],
    });
    expect(kallisto.success && language.success).toBe(true);
    return dir;
}

const PRELUDE = `
    globalThis.document = new EventTarget();
    const events = [];
    document.addEventListener("k:code:language", (e) => events.push(e.detail.language));
    const load = async (file) => new Function("global", await Bun.file(file).text())(globalThis);
`;
const REPORT = `console.log(JSON.stringify({
    events,
    typescript: typeof Prism.languages.typescript,
    javascript: typeof Prism.languages.javascript,
}));`;

test("a standalone language script registers into Kallisto's Prism and announces itself", async () => {
    const dir = await buildBundles();
    try {
        const result = await run(`${PRELUDE}
            await load(${JSON.stringify(`${dir}/kallisto.js`)});
            events.length = 0;
            await load(${JSON.stringify(`${dir}/typescript.js`)});
            ${REPORT}`);
        expect(result).toEqual({ events: ["typescript"], typescript: "object", javascript: "object" });
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test("a standalone language script loaded before Kallisto waits for it", async () => {
    const dir = await buildBundles();
    try {
        const result = await run(`${PRELUDE}
            await load(${JSON.stringify(`${dir}/typescript.js`)});
            if (events.length) throw new Error("registered before Kallisto");
            await load(${JSON.stringify(`${dir}/kallisto.js`)});
            ${REPORT}`);
        expect(result.events).toContain("typescript");
        expect(result).toMatchObject({ typescript: "object", javascript: "object" });
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});
