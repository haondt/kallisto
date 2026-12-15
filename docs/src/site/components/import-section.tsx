import { readFileSync } from "node:fs";
import { kallistoPackage } from "../../config.ts";
import { ComponentTag } from "./component-tag.tsx";

const COMPONENTS_DIR = `${import.meta.dir}/../../../../src/components`;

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

/** The "Import" section of a component page: the import line, and the other components it also defines. */
export function ImportSection({ component }: { component: string }) {
    const dependencies = getDependencies(component);
    return (
        <k-section label="Import" link indent:desktop flex="column" gap="line">
            <k-code-block language="javascript" controls="copy" code={`import "${kallistoPackage}/${component}";`} />
            {dependencies.length > 0 && (
                <p>
                    Also imports{" "}
                    {dependencies.map((dep, i) => (
                        <>
                            {i > 0 && (i === dependencies.length - 1 ? " and " : ", ")}
                            <ComponentTag component={dep} />
                        </>
                    ))}
                    .
                </p>
            )}
        </k-section>
    );
}
