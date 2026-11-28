// Builds the docs as a static site into docs/dist, laid out as a static host serves it: src/site/pages/<name>.tsx as
// <name>/index.html (src/site/pages/index.tsx as index.html), the bundled client in assets/, and public/ as it is.
// Every URL in the pages is under the base path in src/config.ts. Needs the library built first (`just build`): the client
// imports it from ../dist. Run it from docs/ (`bun --cwd docs scripts/build.ts`), since Bun reads the JSX settings in
// docs/tsconfig.json from the directory it starts in.
//
// `--watch` rebuilds on every change to the docs or the library, for `just demo`.
import { watch } from "node:fs";
import { Glob } from "bun";
import { LOADER_FILE } from "../src/config.ts";
import { getPlaygroundThemeFileName, PLAYGROUND_LIBRARY_FILES, PLAYGROUND_THEMES } from "../src/playground.ts";

const dir = `${import.meta.dir}/..`;
const out = `${dir}/dist`;

if (process.argv.includes("--watch")) {
    let pending: Timer | undefined;
    let building = false;
    let again = false;
    async function rebuild() {
        if (building) {
            again = true;
            return;
        }
        building = true;
        await Bun.spawn(["bun", import.meta.path], { stdout: "inherit", stderr: "inherit" }).exited;
        building = false;
        if (again) {
            again = false;
            await rebuild();
        }
    }
    function onChange(ignored: string[]) {
        return (_: unknown, file: string | null) => {
            if (file && ignored.some((p) => file.startsWith(p))) return;
            clearTimeout(pending);
            pending = setTimeout(rebuild, 200);
        };
    }
    // docs/dist is the output and docs/node_modules is installed, so neither triggers a build.
    watch(dir, { recursive: true }, onChange(["dist", "node_modules"]));
    // The library, once its own watcher has built it.
    if (!(await Bun.file(`${dir}/../dist/index.js`).exists())) console.log("docs: waiting for ../dist");
    else await rebuild();
    watch(`${dir}/../dist`, { recursive: true }, onChange([]));
    console.log("docs: watching docs/ and dist/");
} else {
    await build();
}

async function build() {
    if (!(await Bun.file(`${dir}/../dist/index.js`).exists())) {
        console.error("../dist is missing: run `just build` first");
        process.exit(1);
    }

    await Bun.$`rm -rf ${out}`;

    const client = await Bun.build({
        entrypoints: [`${dir}/src/client/index.ts`],
        outdir: `${out}/assets`,
        naming: "client.[ext]",
        target: "browser",
        minify: true,
        sourcemap: "external",
        define: { "process.env.NODE_ENV": '"production"' },
    });
    if (!client.success) {
        for (const log of client.logs) console.error(log);
        process.exit(1);
    }

    // The playground's preview loads the library as a CDN consumer would, with a stylesheet per theme.
    const previewFiles = [...PLAYGROUND_LIBRARY_FILES, ...PLAYGROUND_THEMES.map(getPlaygroundThemeFileName)];
    for (const file of previewFiles) {
        await Bun.write(`${out}/assets/${file}`, Bun.file(`${dir}/../dist/${file}`));
    }

    await Bun.write(`${out}/assets/${LOADER_FILE}`, Bun.file(`${dir}/../dist/${LOADER_FILE}`));

    for (const file of new Glob("**/*.tsx").scanSync({ cwd: `${dir}/src/site/pages` })) {
        const path = file.replace(/\.tsx$/, "").replace(/(^|\/)index$/, "");
        const page = (await import(`${dir}/src/site/pages/${file}`)).default;
        await Bun.write(`${out}/${path}${path ? "/" : ""}index.html`, await page());
    }

    // public/ is copied as it is.
    for (const file of new Glob("**/*").scanSync({ cwd: `${dir}/public` })) {
        await Bun.write(`${out}/${file}`, Bun.file(`${dir}/public/${file}`));
    }

    console.log(`docs: ${out}`);
}
