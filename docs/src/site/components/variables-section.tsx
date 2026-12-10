import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Children } from "@kitajs/html";
import type { CSSResult, CSSResultGroup } from "lit";
import { ComponentTag } from "./component-tag.tsx";

const SRC_DIR = `${import.meta.dir}/../../../../src`;

function withoutComments(source: string) {
    return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

function varNames(css: string) {
    return [...new Set([...css.matchAll(/var\((--k-[\w-]+)/g)].map((m) => m[1]!))];
}

/** The default of every `--k-*` token, from the stylesheet that declares them and the ones it imports. */
function readDefaults(file = `${SRC_DIR}/styles/lib/variables.css`, defaults = new Map<string, string>()) {
    const css = readFileSync(file, "utf8");
    for (const [, name, value] of css.matchAll(/(--k-[\w-]+)\s*:\s*([^;]+);/g)) defaults.set(name!, value!.trim());
    for (const [, path] of css.matchAll(/@import "([^"]+)"/g)) readDefaults(`${dirname(file)}/${path}`, defaults);
    return defaults;
}

const DEFAULTS = readDefaults();

/** The `--k-*` tokens a component reads: in its evaluated styles, and names its code looks up. */
async function getTokens(component: string) {
    const dir = `${SRC_DIR}/components/${component}`;
    const { styles }: { styles: CSSResultGroup[] } = await import(`${dir}/${component}.styles.ts`);
    const otherStyleFiles = readdirSync(dir).filter(
        (file) => file.endsWith(".styles.ts") && file !== `${component}.styles.ts`,
    );
    const otherStyles = (await Promise.all(otherStyleFiles.map((file) => import(`${dir}/${file}`)))).flatMap((module) =>
        Object.values(module).filter((value): value is CSSResult => typeof (value as CSSResult)?.cssText === "string"),
    );
    const css = [styles, otherStyles]
        .flat(Infinity as 1)
        .map((style) => (style as CSSResult).cssText)
        .join("\n");
    const code = withoutComments(readFileSync(`${dir}/${component}.ts`, "utf8"));
    const looked = [...code.matchAll(/["'`](--k-[\w-]+)["'`]/g)].map((m) => m[1]!);
    return [...new Set([...varNames(css), ...looked])];
}

/** The components a component renders, from the `<k-*>` tags in its source: one level, not theirs. */
function getRendered(component: string) {
    const source = withoutComments(readFileSync(`${SRC_DIR}/components/${component}/${component}.ts`, "utf8"));
    return [...new Set([...source.matchAll(/<k-([a-z][a-z-]*)/g)].map((m) => m[1]!))].filter(
        (tag) => tag !== component && existsSync(`${SRC_DIR}/components/${tag}/${tag}.styles.ts`),
    );
}

/** The tokens that the default values of `tokens` are derived from, and theirs, besides `tokens` themselves. */
function getDerived(tokens: string[]) {
    const derived: string[] = [];
    const queue = [...tokens];
    while (queue.length) {
        for (const dependency of varNames(DEFAULTS.get(queue.shift()!) ?? "")) {
            if (tokens.includes(dependency) || derived.includes(dependency)) continue;
            derived.push(dependency);
            queue.push(dependency);
        }
    }
    return derived;
}

function TokenTable({ tokensTitle, tokens }: { tokensTitle: Children; tokens: string[] }) {
    return (
        <k-table>
            <k-thead>
                <k-tr>
                    <k-th>{tokensTitle}</k-th>
                    <k-th style="min-width: 12rem;">Default</k-th>
                </k-tr>
            </k-thead>
            <k-tbody>
                {tokens.map((token) => (
                    <k-tr>
                        <k-td>
                            <k-code>{token}</k-code>
                        </k-td>
                        <k-td>
                            <k-code safe>{DEFAULTS.get(token) ?? "(not set)"}</k-code>
                        </k-td>
                    </k-tr>
                ))}
            </k-tbody>
        </k-table>
    );
}

/**
 * The "Variables" section of a component page: the `--k-*` tokens the component reads, then those of the components it
 * renders, then the tokens all of those are derived from.
 */
export async function VariablesSection({ component }: { component: string }) {
    const own = await getTokens(component);
    const shown = [...own];
    const inner: { name: string; tokens: string[] }[] = [];
    for (const name of getRendered(component)) {
        const tokens = (await getTokens(name)).filter((token) => !shown.includes(token));
        shown.push(...tokens);
        if (tokens.length) inner.push({ name, tokens });
    }
    const derived = getDerived(shown);
    return (
        <k-section label="Variables" link indent:desktop flex="column" gap="card">
            {own.length > 0 && <TokenTable tokensTitle="Token" tokens={own} />}
            {inner.map(({ name, tokens }) => (
                <TokenTable
                    tokensTitle={
                        <>
                            Read by its internal <ComponentTag component={name} />
                        </>
                    }
                    tokens={tokens}
                />
            ))}
            {derived.length > 0 && <TokenTable tokensTitle="Upstream tokens" tokens={derived} />}
        </k-section>
    );
}
