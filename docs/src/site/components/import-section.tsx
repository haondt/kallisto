import { readFileSync } from "node:fs";
import { Glob } from "bun";
import { url } from "../../config.ts";

const COMPONENTS_DIR = `${import.meta.dir}/../../../../src/components`;
const PAGES_DIR = `${import.meta.dir}/../pages`;

/** The path of a component's page, whichever section it is in, or undefined if it has none. */
function findPagePath(name: string) {
    const [file] = new Glob(`*/${name}.tsx`).scanSync({ cwd: PAGES_DIR });
    return file?.replace(/\.tsx$/, "");
}

/** The components a component's import also defines: what its source imports at runtime, and what those import. */
function getDependencies(name: string, found = new Set<string>()) {
    const source = readFileSync(`${COMPONENTS_DIR}/${name}/${name}.ts`, "utf8");
    for (const [, dep] of source.matchAll(/^import (?!type\b)[^;]*?["']\.\.\/([\w-]+)\/\1\.ts["']/gm)) {
        if (dep === name || found.has(dep!)) continue;
        found.add(dep!);
        getDependencies(dep!, found);
    }
    return [...found].sort();
}

function DependencyName({ name }: { name: string }) {
    const pagePath = findPagePath(name);
    const tag = <k-code safe>{`<k-${name}>`}</k-code>;
    return pagePath ? <a href={url(pagePath)}>{tag}</a> : tag;
}

/** The "Import" section of a component page: the import line, and the other components it also defines. */
export function ImportSection({ component }: { component: string }) {
    const dependencies = getDependencies(component);
    return (
        <k-section label="Import" link indent:desktop flex="column" gap="line">
            <k-code-block language="javascript" controls="copy" code={`import "kallisto/${component}";`} />
            {dependencies.length > 0 && (
                <p>
                    Also imports{" "}
                    {dependencies.map((dep, i) => (
                        <>
                            {i > 0 && (i === dependencies.length - 1 ? " and " : ", ")}
                            <DependencyName name={dep} />
                        </>
                    ))}
                    .
                </p>
            )}
        </k-section>
    );
}
