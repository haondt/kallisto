import { join } from "node:path";
import { DIST_DIR } from "../../paths";
import { CARDS_SCENARIOS } from "../../scenarios/cards";
import { SCENARIOS, type Scenario } from "../../types";
import type { Contender } from "../../types";
import { renderCardsPage } from "./cards-page";
import { renderDocsButtonPage } from "./docs-button-page";
import type { KallistoPageOptions } from "./document";
import { renderScrollersPage } from "./scrollers-page";

const LIBRARY_DIR = join(import.meta.dir, "..", "..", "..", "..", "dist");
const LIBRARY_FILES = ["kallisto.loader.min.js", "kallisto.min.css", "kallisto.extras.min.css"];
const BUNDLE_ENTRIES: Record<string, string> = {
    cards: "entry-cards.ts",
    "docs-button": "entry-docs-button.ts",
    scrollers: "entry-scrollers.ts",
};

const getBundleName = (scenario: Scenario) => (scenario in CARDS_SCENARIOS ? "cards" : scenario);

function renderPage(scenario: Scenario, options?: KallistoPageOptions): string {
    if (scenario === "docs-button") return renderDocsButtonPage(options);
    if (scenario === "scrollers") return renderScrollersPage(options);
    return renderCardsPage(CARDS_SCENARIOS[scenario], options);
}

// The pages load the library through the loader, which loads it after the first paint, and the stylesheets. The pages
// import the built library, so `just build` has to have run.
async function writePagesAndLibraryFiles(
    contender: Contender,
    getOptions?: (scenario: Scenario) => KallistoPageOptions,
): Promise<void> {
    const assetsDir = join(DIST_DIR, contender, "assets");
    for (const fileName of LIBRARY_FILES) {
        await Bun.write(join(assetsDir, fileName), Bun.file(join(LIBRARY_DIR, fileName)));
    }
    for (const scenario of SCENARIOS) {
        await Bun.write(join(DIST_DIR, contender, scenario, "index.html"), renderPage(scenario, getOptions?.(scenario)));
    }
}

// The loader loads a bundle of only the components each page uses, which it imports as a module
async function buildContender(contender: Contender, pageOptions: KallistoPageOptions = {}): Promise<void> {
    await writePagesAndLibraryFiles(contender, (scenario) => ({
        ...pageOptions,
        librarySource: `../assets/entry-${getBundleName(scenario)}.js`,
    }));
    const bundle = await Bun.build({
        entrypoints: Object.values(BUNDLE_ENTRIES).map((entry) => join(import.meta.dir, entry)),
        outdir: join(DIST_DIR, contender, "assets"),
        naming: "[name].[ext]",
        format: "esm",
        target: "browser",
        minify: true,
        define: { "process.env.NODE_ENV": '"production"' },
    });
    if (!bundle.success) throw new Error(`kallisto bundle failed:\n${bundle.logs.join("\n")}`);
}

export async function buildKallistoBundledContender(): Promise<void> {
    await buildContender("kallisto-bundled");
}

export async function buildKallistoProgressiveContender(): Promise<void> {
    await buildContender("kallisto-progressive", { isProgressive: true });
}
