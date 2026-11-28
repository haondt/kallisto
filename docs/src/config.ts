// Where the site is hosted, as a path: "/" by default, and DOCS_BASE=/kallisto/ for docs.haondt.dev/kallisto/. Every URL
// in a page goes through `url()`, and the dev server serves under the same prefix, so a wrong path fails locally too.
export const base = process.env.DOCS_BASE ?? "/";
if (!/^\/(.*\/)?$/.test(base)) throw new Error(`DOCS_BASE must start and end with "/" (got ${JSON.stringify(base)})`);

export function url(path: string) {
    return base + path.replace(/^\//, "");
}

export function getAssetUrl(file: string) {
    return url(`assets/${file}`);
}

/** The loader that Kallisto ships, copied into the site's assets. */
export const LOADER_FILE = "kallisto.loader.min.js";
