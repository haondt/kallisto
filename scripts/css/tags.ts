import { Glob } from "bun";

const root = new URL("../../", import.meta.url).pathname;
const TAG_CONSTANT = /export const (K_[A-Z0-9_]+) = "(k-[a-z0-9-]+)"/g;
const REGISTERED_TAG_CONSTANT = /@customElement\((K_[A-Z0-9_]+)\)/g;

/** The tag of every component that registers one. A tag constant that nothing registers, like `K_LITE_FRAME`, is left out. A constant can be defined outside `src/components`, like `K_STATUS`. */
export async function componentTags(): Promise<string[]> {
    const tagOfConstant = new Map<string, string>();
    const registeredConstants = new Set<string>();
    for (const path of new Glob("src/**/*.ts").scanSync({ cwd: root })) {
        const source = await Bun.file(`${root}${path}`).text();
        for (const [, constant, tag] of source.matchAll(TAG_CONSTANT)) tagOfConstant.set(constant!, tag!);
        for (const [, constant] of source.matchAll(REGISTERED_TAG_CONSTANT)) registeredConstants.add(constant!);
    }
    const tags = [...registeredConstants].map((constant) => {
        const tag = tagOfConstant.get(constant);
        if (!tag)
            throw new Error(`@customElement(${constant}) has no \`export const ${constant} = "k-…"\` in a component`);
        return tag;
    });
    return tags.sort();
}
