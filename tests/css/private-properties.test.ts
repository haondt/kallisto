import { expect, test } from "bun:test";
import { Glob } from "bun";

const STYLE_FILES = [...new Glob("src/components/**/*.styles.ts").scanSync(), "src/core/form/styles.ts"].sort();

type Rule = { selectors: string[]; declared: string[] };

function splitSelectors(selector: string) {
    const selectors: string[] = [];
    let depth = 0;
    let current = "";
    for (const character of selector) {
        if (character === "(" || character === "[") depth++;
        if (character === ")" || character === "]") depth--;
        if (character === "," && depth === 0) {
            selectors.push(current.trim());
            current = "";
        } else current += character;
    }
    selectors.push(current.trim());
    return selectors;
}

/** Whether the selector matches the host itself, with no descendant after it. */
function isHostOnly(selector: string) {
    if (!selector.startsWith(":host")) return false;
    let index = ":host".length;
    if (selector[index] === "(") {
        let depth = 0;
        do {
            if (selector[index] === "(") depth++;
            if (selector[index] === ")") depth--;
            index++;
        } while (depth > 0 && index < selector.length);
    }
    return index === selector.length;
}

async function readRules(file: string): Promise<Rule[]> {
    const source = (await Bun.file(file).text()).replace(/\$\{[^{}]*\}/g, "");
    return [...source.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
        selectors: splitSelectors(selector!.replace(/\/\*[\s\S]*?\*\//g, "").trim()),
        declared: [...body!.matchAll(/(--[a-z0-9_-]+)\s*:/g)].map((match) => match[1]!),
    }));
}

test("a component's own custom properties are named --_*", async () => {
    const misnamed: string[] = [];
    for (const file of STYLE_FILES) {
        for (const { declared } of await readRules(file)) {
            for (const name of declared)
                if (!name.startsWith("--_") && !name.startsWith("--k-")) misnamed.push(`${file}: ${name}`);
        }
    }
    expect(misnamed).toEqual([]);
});

test("a custom property that only some :host rules set is reset on every :host", async () => {
    const unreset: string[] = [];
    for (const file of STYLE_FILES) {
        const rules = await readRules(file);
        const reset = new Set(
            rules
                .filter((rule) => rule.selectors.every((selector) => selector === ":host"))
                .flatMap((rule) => rule.declared),
        );
        const conditional = rules
            .filter(
                (rule) => rule.selectors.every(isHostOnly) && !rule.selectors.every((selector) => selector === ":host"),
            )
            .flatMap((rule) => rule.declared);
        for (const name of new Set(conditional))
            if (name.startsWith("--_") && !reset.has(name)) unreset.push(`${file}: ${name}`);
    }
    expect(unreset).toEqual([]);
});
