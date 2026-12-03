import { withBreakpoints } from "./breakpoints.ts";
import { liteFrameCss } from "./lite-frame.ts";
import { scopedCss } from "./scoped.ts";
import { untilReadyCss } from "./until-ready.ts";

const VIRTUAL_NAMESPACE = "kallisto-virtual";

const MODULES: Record<string, () => string | Promise<string>> = {
    "virtual:until-ready.css": untilReadyCss,
    "virtual:scoped.css": scopedCss,
    "virtual:lite-frame.css": liteFrameCss,
};

export const cssPlugin: Bun.BunPlugin = {
    name: "kallisto-css",
    setup(build) {
        build.onResolve({ filter: /^virtual:.*\.css$/ }, (args) =>
            args.path in MODULES ? { path: args.path, namespace: VIRTUAL_NAMESPACE } : undefined,
        );
        build.onLoad({ filter: /[\\/]src[\\/]styles[\\/].*\.css$/ }, async ({ path }) => ({
            contents: withBreakpoints(await Bun.file(path).text()),
            loader: "css",
        }));
        build.onLoad({ filter: /.*/, namespace: VIRTUAL_NAMESPACE }, async (args) => ({
            contents: await MODULES[args.path]!(),
            loader: "css",
        }));
    },
};
