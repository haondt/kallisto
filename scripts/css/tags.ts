import { Glob } from "bun";

const root = new URL("../../", import.meta.url).pathname;

export async function componentTags(): Promise<string[]> {
    const tags = new Set<string>();
    for (const path of new Glob("src/components/**/*.ts").scanSync({ cwd: root })) {
        for (const match of (await Bun.file(`${root}${path}`).text()).matchAll(/@customElement\("(k-[a-z0-9-]+)"\)/g))
            tags.add(match[1]!);
    }
    return [...tags].sort();
}
