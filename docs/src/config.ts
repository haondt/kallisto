// Where the site is hosted, as a path: "/" by default, and KALLISTO_DOCS_BASE=/kallisto/ (or DOCS_BASE) for docs.haondt.dev/kallisto/. Every URL
// in a page goes through `url()`, and the dev server serves under the same prefix, so a wrong path fails locally too.
export const base = process.env.KALLISTO_DOCS_BASE ?? process.env.DOCS_BASE ?? "/";
if (!/^\/(.*\/)?$/.test(base))
    throw new Error(`KALLISTO_DOCS_BASE must start and end with "/" (got ${JSON.stringify(base)})`);

export const kallistoVersion = process.env.KALLISTO_DOCS_VERSION ?? "latest";
// The package name that the examples import from and the CDN serves.
export const kallistoPackage = process.env.KALLISTO_DOCS_PACKAGE ?? "@haondt/kallisto";
export const kallistoCdn = `https://cdn.haondt.dev/npm/${kallistoPackage}/${kallistoVersion}/dist`;

export function url(path: string) {
    return base + path.replace(/^\//, "");
}

export function getAssetUrl(file: string) {
    return url(`assets/${file}`);
}

/** The loader that Kallisto ships, copied into the site's assets. */
export const LOADER_FILE = "kallisto.loader.min.js";
