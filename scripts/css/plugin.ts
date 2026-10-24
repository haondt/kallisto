import { withBreakpoints } from "./breakpoints.ts";
import { cloakCss } from "./cloak.ts";
import { scopedCss } from "./scoped.ts";

const modules: Record<string, () => string | Promise<string>> = {
    "virtual:cloak.css": cloakCss,
    "virtual:scoped.css": scopedCss,
};

export const cssPlugin: Bun.BunPlugin = {
    name: "kallisto-css",
    setup(build) {
        build.onResolve({ filter: /^virtual:(cloak|scoped)\.css$/ }, (args) => ({
            path: args.path,
            namespace: "kallisto-virtual",
        }));
        build.onLoad({ filter: /[\\/]src[\\/]styles[\\/].*\.css$/ }, async ({ path }) => ({
            contents: withBreakpoints(await Bun.file(path).text()),
            loader: "css",
        }));
        build.onLoad({ filter: /.*/, namespace: "kallisto-virtual" }, async (args) => ({
            contents: await modules[args.path]!(),
            loader: "css",
        }));
    },
};
