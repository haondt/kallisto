import { cp } from "node:fs/promises";
import { dirname, join } from "node:path";
import { DIST_DIR } from "../../paths";
import { CARDS_SCENARIOS } from "../../scenarios/cards";
import { type Contender, SCENARIOS, type Scenario } from "../../types";
import { renderCardsPage } from "./cards-page";
import { renderDocsButtonPage } from "./docs-button-page";
import type { WebAwesomePageOptions } from "./document";
import { renderScrollersPage } from "./scrollers-page";

const PACKAGE_DIR = dirname(Bun.resolveSync("@awesome.me/webawesome/package.json", import.meta.dir));
const ASSETS_URL = "../assets";
const BUNDLE_ENTRIES: Record<string, string> = {
    cards: "entry-cards.ts",
    "docs-button": "entry-docs-button.ts",
    scrollers: "entry-scrollers.ts",
};

const getBundleName = (scenario: Scenario) => (scenario in CARDS_SCENARIOS ? "cards" : scenario);

function renderPage(scenario: Scenario, options: WebAwesomePageOptions): string {
    if (scenario === "docs-button") return renderDocsButtonPage(options);
    if (scenario === "scrollers") return renderScrollersPage(options);
    return renderCardsPage(CARDS_SCENARIOS[scenario], options);
}

async function writePages(contender: Contender, getOptions: (scenario: Scenario) => WebAwesomePageOptions) {
    for (const scenario of SCENARIOS) {
        await Bun.write(join(DIST_DIR, contender, scenario, "index.html"), renderPage(scenario, getOptions(scenario)));
    }
}

async function bundleModules(entrypoints: string[], outdir: string): Promise<void> {
    const bundle = await Bun.build({
        entrypoints,
        outdir,
        naming: "[name].[ext]",
        format: "esm",
        target: "browser",
        minify: true,
        define: { "process.env.NODE_ENV": '"production"' },
    });
    if (!bundle.success) throw new Error(`web awesome bundle failed:\n${bundle.logs.join("\n")}`);
}

// Only the components each page uses, bundled, with the styles as the package ships them. `allDefined` is its own small
// module so the page's ready script can import it
async function buildBundledContender(contender: Contender): Promise<void> {
    const assetsDir = join(DIST_DIR, contender, "assets");
    await bundleModules(
        [
            ...Object.values(BUNDLE_ENTRIES).map((entry) => join(import.meta.dir, entry)),
            join(PACKAGE_DIR, "dist", "utilities", "defined.js"),
        ],
        assetsDir,
    );
    await cp(join(PACKAGE_DIR, "dist", "styles"), join(assetsDir, "styles"), { recursive: true });
    await writePages(contender, (scenario) => ({
        stylesDir: `${ASSETS_URL}/styles`,
        allDefinedModule: `${ASSETS_URL}/defined.js`,
        componentScript: `${ASSETS_URL}/entry-${getBundleName(scenario)}.js`,
    }));
}

export const buildWebAwesomeBundledContender = () => buildBundledContender("webawesome-bundled");
