// Builds dist/ for the two ways Kallisto is consumed:
//
// 1. Bundler users (npm): `import "kallisto/button"`, Lit peer dependency, .d.ts files.
// 2. Vendoring (cdn): kallisto.min.js: every component, Lit and the stylesheets, and kallisto.loader.min.js, which loads
//    it after the first paint
//
// `--watch` rebuilds on every change in src/ for the demo: it keeps dist/ (and so the .d.ts files) and skips the .d.ts
// step, so stale chunks build up until the next full build.
//
import { watch } from "node:fs";
import { Glob } from "bun";
import { COMPONENT_SPECS } from "../src/spec.ts";
import { cssPlugin } from "./css/plugin.ts";
import { generateLanguages, globalPrismPlugin } from "./prism-languages.ts";

const common = {
    outdir: "./dist",
    sourcemap: "external",
    minify: true,
    target: "browser",
    define: { "process.env.NODE_ENV": '"production"' },
} as const;

const watching = process.argv.includes("--watch");

if (!watching) await Bun.$`rm -rf dist`;

const languages = await generateLanguages();

const components = [...new Glob("src/components/*/index.ts").scanSync()].sort().map((p) => `./${p}`);

// Optional translations: `import "kallisto/i18n/languages/fr"`.
const translations = [...new Glob("src/core/i18n/languages/*/index.ts").scanSync()].sort().map((p) => `./${p}`);

const stylesheets = [...new Glob("src/styles/kallisto*.css").scanSync()].sort().map((p) => `./${p}`);

async function build() {
    const builds = await Promise.all([
        Bun.build({
            ...common,
            root: "./src",
            entrypoints: [
                "./src/index.ts",
                "./src/core/config/configuration.ts",
                "./src/spec.ts",
                ...components,
                ...translations,
                ...languages,
            ],
            format: "esm",
            splitting: true,
            external: ["lit", "lit/*", "@lit/*"],
        }),
        // target "bun" to avoid flattened selectors, which would make kallisto.utils.css huge.
        // Nesting works in Chrome 120+, Safari 17.2+ and Firefox 117+.
        Bun.build({ ...common, target: "bun", root: "./src", entrypoints: stylesheets, plugins: [cssPlugin] }),
        Bun.build({ ...common, entrypoints: ["./src/index.ts"], format: "iife", naming: "kallisto.min.[ext]" }),
        Bun.build({ ...common, entrypoints: ["./src/loader.ts"], format: "iife", naming: "kallisto.loader.min.[ext]" }),
        // Loaded after kallisto.min.js, one per language: `code/languages/python.min.js`.
        Bun.build({
            ...common,
            root: "./src/components/code/languages",
            entrypoints: languages,
            format: "iife",
            naming: "code/languages/[dir].min.[ext]",
            plugins: [globalPrismPlugin],
        }),
    ]);
    for (const result of builds) {
        if (result.success) continue;
        for (const log of result.logs) console.error(log);
        return false;
    }

    for (const path of new Glob("dist/styles/kallisto*.css").scanSync()) {
        await Bun.write(path.replace("dist/styles/", "dist/").replace(/\.css$/, ".min.css"), Bun.file(path));
    }

    await Bun.write("dist/kallisto.spec.json", `${JSON.stringify({ components: COMPONENT_SPECS }, null, 2)}\n`);

    if (!watching) await Bun.$`bun tsc -p tsconfig.build.json`;
    return true;
}

if (!(await build())) process.exit(1);

if (watching) {
    let pending: Timer | undefined;
    // The generated language modules are written into src/, so they are left out to avoid rebuilding in a loop.
    watch("./src", { recursive: true }, (_, file) => {
        if (file?.startsWith("components/code/languages")) return;
        clearTimeout(pending);
        pending = setTimeout(async () => console.log((await build()) ? "rebuilt dist/" : "build failed"), 100);
    });
    console.log("watching src/");
}
