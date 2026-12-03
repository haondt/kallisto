import { join } from "node:path";
import type { NextConfig } from "next";

const config: NextConfig = {
    output: "export",
    // The pages are served from dist/next/, and the build imports from the rest of perf/
    basePath: "/next",
    trailingSlash: true,
    turbopack: { root: join(import.meta.dirname, "..", "..", "..", "..") },
};

export default config;
