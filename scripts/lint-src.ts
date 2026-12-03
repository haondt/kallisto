// Checks the library source against the subset of project conventions that can be enforced mechanically.
//
// A component imports every component it renders, so importing it alone (`import "kallisto/text-control"`) registers
// everything its template uses. What a component renders is in its own files and in the classes it extends, so a
// `class` whose base can't be traced to a declaration is reported rather than skipped.

import { dirname, resolve } from "node:path";
import { Glob } from "bun";

const SRC_DIR = resolve(import.meta.dir, "../src");
const COMPONENTS_DIR = `${SRC_DIR}/components`;
const COMPONENT_INDEX = /^components\/([^/]+)\/index\.ts$/;
const COMPONENT_TAG = /<k-([a-z0-9-]+)/g;
const BLOCK_COMMENT = /\/\*[\s\S]*?\*\//g;
const LINE_COMMENT = /^\s*\/\/.*$/gm;
const VALUE_IMPORT = /import\s+(?!type\b)([^;"]*?)\s+from\s+"([^"]+)"/g;
const CLASS_EXTENDS = /class\s+(\w+)\s+extends\s+([\w$.]+)\s*(\()?/g;

const problems: string[] = [];
function report(file: string, message: string) {
    problems.push(`${file.replace(`${SRC_DIR}/`, "src/")}: ${message}`);
}

const transpiler = new Bun.Transpiler({ loader: "ts" });
const sources = new Map<string, string>();
for await (const path of new Glob("**/*.ts").scan({ cwd: SRC_DIR })) {
    const source = await Bun.file(`${SRC_DIR}/${path}`).text();
    sources.set(`${SRC_DIR}/${path}`, source.replace(BLOCK_COMMENT, "").replace(LINE_COMMENT, ""));
}

const componentNames = [...sources.keys()]
    .map((file) => file.slice(SRC_DIR.length + 1).match(COMPONENT_INDEX)?.[1])
    .filter((name): name is string => name !== undefined)
    .sort();

/** Every file reachable from `entry` through imports, so every component registered by importing it. */
function collectImportedFiles(entry: string) {
    const files = new Set<string>();
    const pending = [entry];
    for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
        if (files.has(file)) continue;
        files.add(file);
        for (const { path } of transpiler.scan(sources.get(file) ?? "").imports) {
            if (!path.startsWith(".")) continue;
            const imported = resolve(dirname(file), path);
            if (sources.has(imported)) pending.push(imported);
            else report(file, `imports ${path}, which is not a source file`);
        }
    }
    return files;
}

/** The local name of each value import in `file`, with the path it comes from. */
function collectImportedNames(file: string) {
    const names = new Map<string, string>();
    for (const [, clause, path] of (sources.get(file) ?? "").matchAll(VALUE_IMPORT)) {
        for (const part of (clause as string).replace(/[{}]/g, ",").split(",")) {
            const name = part
                .trim()
                .split(/\s+as\s+/)
                .pop()
                ?.trim();
            if (name) names.set(name, path as string);
        }
    }
    return names;
}

/**
 * The files that render what a component renders: its own, and those of the classes its classes extend, transitively.
 * A base that can't be traced to the file that declares it is reported.
 */
function collectRenderingFiles(componentName: string) {
    const files = new Set<string>();
    const pending = [...sources.keys()].filter(
        (file) => file.startsWith(`${COMPONENTS_DIR}/${componentName}/`) && !file.endsWith(".styles.ts"),
    );
    for (let file = pending.pop(); file !== undefined; file = pending.pop()) {
        if (files.has(file)) continue;
        files.add(file);
        const source = sources.get(file) ?? "";
        const importedNames = collectImportedNames(file);
        for (const [, className, base, isCall] of source.matchAll(CLASS_EXTENDS)) {
            if (isCall) {
                report(file, `class ${className} extends a call (${base}(...)), so its base can't be traced`);
            } else if (new RegExp(`class\\s+${base}\\b`).test(source)) {
            } else if (!importedNames.has(base as string)) {
                report(file, `class ${className} extends ${base}, which is neither declared nor imported here`);
            } else if ((importedNames.get(base as string) as string).startsWith(".")) {
                const baseFile = resolve(dirname(file), importedNames.get(base as string) as string);
                if (new RegExp(`class\\s+${base}\\b`).test(sources.get(baseFile) ?? "")) pending.push(baseFile);
                else
                    report(
                        file,
                        `class ${className} extends ${base}, which ${baseFile.replace(`${SRC_DIR}/`, "src/")} does not declare`,
                    );
            }
        }
    }
    return files;
}

for (const name of componentNames) {
    const importedComponents = new Set(
        [...collectImportedFiles(`${COMPONENTS_DIR}/${name}/index.ts`)]
            .filter((file) => file.startsWith(`${COMPONENTS_DIR}/`))
            .map((file) => file.slice(COMPONENTS_DIR.length + 1).split("/")[0]),
    );
    const renderedTags = new Map<string, string>();
    for (const file of collectRenderingFiles(name)) {
        for (const [, tag] of (sources.get(file) ?? "").matchAll(COMPONENT_TAG)) renderedTags.set(tag as string, file);
    }
    for (const [tag, file] of renderedTags) {
        if (tag === name || !componentNames.includes(tag) || importedComponents.has(tag)) continue;
        report(file, `${name} renders <k-${tag}> but never imports components/${tag}`);
    }
}

if (problems.length) {
    console.error([...new Set(problems)].join("\n"));
    process.exit(1);
}
