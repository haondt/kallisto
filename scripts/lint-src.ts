// Checks the library source against the subset of project conventions that can be enforced mechanically.
//
// A component imports every component it renders, so importing it alone (`import "kallisto/text-control"`) registers
// everything its template uses. What a component renders is in its own files and in the classes it extends, so a
// `class` whose base can't be traced to a declaration is reported rather than skipped.
//
// Each component folder, and `core` as a whole, is one module. Modules must not import each other in a cycle.
//
// Every `<name>.spec.ts` in a component folder must be imported by `src/spec.ts`, which is where the specs are collected.

import { dirname, resolve } from "node:path";
import { Glob } from "bun";

const SRC_DIR = resolve(import.meta.dir, "../src");
const COMPONENTS_DIR = `${SRC_DIR}/components`;
const STYLE_GENERATORS_PREFIX = "styles/";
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
const rawSources = new Map<string, string>();
for await (const path of new Glob("**/*.ts").scan({ cwd: SRC_DIR })) {
    if (path.startsWith(STYLE_GENERATORS_PREFIX)) continue;
    const source = await Bun.file(`${SRC_DIR}/${path}`).text();
    rawSources.set(`${SRC_DIR}/${path}`, source);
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

/** The module a source file belongs to: its component folder, or `core`. Other files, such as `index.ts`, have none. */
function getModuleOf(file: string) {
    const [area, name] = file.slice(SRC_DIR.length + 1).split("/");
    if (area === "components") return `components/${name}`;
    return area === "core" ? "core" : null;
}

/** For each module, the modules it imports a value from, each with the first import found. */
function collectModuleImports() {
    const moduleImports = new Map<string, Map<string, string>>();
    for (const [file, source] of rawSources) {
        const module = getModuleOf(file);
        if (!module) continue;
        for (const { path } of transpiler.scan(source).imports) {
            if (!path.startsWith(".")) continue;
            const imported = resolve(dirname(file), path);
            const importedModule = getModuleOf(imported);
            if (!importedModule || importedModule === module) continue;
            const imports = moduleImports.get(module) ?? new Map<string, string>();
            if (!imports.has(importedModule)) {
                imports.set(
                    importedModule,
                    `${file.replace(`${SRC_DIR}/`, "")} imports ${imported.replace(`${SRC_DIR}/`, "")}`,
                );
            }
            moduleImports.set(module, imports);
        }
    }
    return moduleImports;
}

function reportImportCycles() {
    const moduleImports = collectModuleImports();
    const finished = new Set<string>();
    const visiting: string[] = [];
    function visit(module: string) {
        const cycleStart = visiting.indexOf(module);
        if (cycleStart !== -1) {
            const cycle = [...visiting.slice(cycleStart), module];
            const edges = cycle.slice(0, -1).map((from, i) => moduleImports.get(from)?.get(cycle[i + 1] as string));
            report(`${SRC_DIR}/${module}`, `import cycle ${cycle.join(" → ")} (${edges.join("; ")})`);
            return;
        }
        if (finished.has(module)) return;
        visiting.push(module);
        for (const imported of moduleImports.get(module)?.keys() ?? []) visit(imported);
        visiting.pop();
        finished.add(module);
    }
    for (const module of moduleImports.keys()) visit(module);
}

reportImportCycles();

function reportUnregisteredSpecs() {
    const specsFile = `${SRC_DIR}/spec.ts`;
    const registered = new Set(
        transpiler.scan(sources.get(specsFile) ?? "").imports.map(({ path }) => resolve(dirname(specsFile), path)),
    );
    for (const file of sources.keys()) {
        if (file.startsWith(`${COMPONENTS_DIR}/`) && file.endsWith(".spec.ts") && !registered.has(file)) {
            report(file, "is not imported by src/spec.ts");
        }
    }
}

reportUnregisteredSpecs();

if (problems.length) {
    console.error([...new Set(problems)].join("\n"));
    process.exit(1);
}
