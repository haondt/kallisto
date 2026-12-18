import { existsSync } from "node:fs";
import { withBreakpoints } from "./breakpoints.ts";

const VIRTUAL_NAMESPACE = "kallisto-virtual";
const VIRTUAL_STYLESHEET = /^virtual:(.+)\.css$/;
const STYLES_DIRECTORY = new URL("../../src/styles/", import.meta.url).pathname;

export const cssPlugin: Bun.BunPlugin = {
    name: "kallisto-css",
    setup(build) {
        build.onResolve({ filter: VIRTUAL_STYLESHEET }, ({ path }) => {
            const generatorPath = `${STYLES_DIRECTORY}${VIRTUAL_STYLESHEET.exec(path)![1]}.ts`;
            return existsSync(generatorPath) ? { path: generatorPath, namespace: VIRTUAL_NAMESPACE } : undefined;
        });
        build.onLoad({ filter: /[\\/]src[\\/]styles[\\/].*\.css$/ }, async ({ path }) => ({
            contents: withBreakpoints(await Bun.file(path).text()),
            loader: "css",
        }));
        build.onLoad({ filter: /.*/, namespace: VIRTUAL_NAMESPACE }, async ({ path }) => ({
            contents: await (await import(path)).default(),
            loader: "css",
        }));
    },
};
