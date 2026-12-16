import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadOrder, type PrismComponents, requires, wrapper } from "../../scripts/prism-languages.ts";

const languages: PrismComponents = {
    markup: {},
    clike: {},
    javascript: { require: "clike" },
    typescript: { require: "javascript" },
    jsx: { require: ["markup", "javascript"] },
    tsx: { require: ["jsx", "typescript"] },
};

test("requires accepts a string, a list or nothing", () => {
    expect(requires(languages, "javascript")).toEqual(["clike"]);
    expect(requires(languages, "jsx")).toEqual(["markup", "javascript"]);
    expect(requires(languages, "markup")).toEqual([]);
});

test("loadOrder puts every language after its requirements, once", () => {
    expect(loadOrder(languages, "tsx")).toEqual(["markup", "clike", "javascript", "jsx", "typescript", "tsx"]);
});

test("wrapper wraps the source in a function that first registers its requirements", () => {
    const out = wrapper(languages, "jsx", "Prism.languages.jsx = {};");

    expect(out).toContain('import { register as need0 } from "../markup/index.ts";');
    expect(out).toContain('import { register as need1 } from "../javascript/index.ts";');
    expect(out).toContain("export function register(Prism) {");
    expect(out.indexOf("need0(Prism);")).toBeLessThan(out.indexOf("need1(Prism);"));
    expect(out.indexOf("need1(Prism);")).toBeLessThan(out.indexOf("Prism.languages.jsx = {};"));
    expect(out).toContain(`registerLanguage("jsx", register, core);`);
});

test("a language with no requirements imports no other language", () => {
    expect(wrapper(languages, "markup", "x;")).not.toContain("need0");
});

test("registering twice on the same Prism runs the source once", async () => {
    const out = wrapper(languages, "markup", "globalThis.__count = (globalThis.__count ?? 0) + 1;")
        .replace('import { Prism as core } from "../../../../core/prism/prism.ts";', "const core = undefined;")
        .replace(/import \{ registerLanguage \}.*\n/, "const registerLanguage = () => {};");
    const dir = await mkdtemp(join(tmpdir(), "kallisto-register-"));
    try {
        const file = join(dir, "wrapper.ts");
        await Bun.write(
            file,
            `${out}\nconst Prism = { languages: {} };\nregister(Prism);\nregister(Prism);\nconsole.log(String(globalThis.__count));`,
        );

        expect((await Bun.$`bun ${file}`.text()).trim()).toBe("1");
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test("a language already defined on the Prism is not registered again", () => {
    const out = wrapper(languages, "markup", "x;");

    expect(out).toContain('Prism.languages["markup"]');
});

test("every language in Prism's components.json has a loadable order", async () => {
    const { languages: all } = (await Bun.file(
        `${import.meta.dir}/../../node_modules/prismjs/components.json`,
    ).json()) as {
        languages: PrismComponents;
    };
    const names = Object.keys(all).filter((k) => k !== "meta");

    expect(names.length).toBeGreaterThan(100);
    for (const name of names) {
        const order = loadOrder(all, name);
        expect(order.at(-1)).toBe(name);
        for (const r of requires(all, name)) expect(order).toContain(r);
    }
});
