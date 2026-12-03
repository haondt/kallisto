import { join } from "node:path";
import { DIST_DIR } from "../../paths";
import { CARDS_SCENARIOS } from "../../scenarios/cards";
import { SCENARIOS, type Scenario } from "../../types";
import { renderCardsPage } from "./cards-page";
import { renderDocsButtonPage } from "./docs-button-page";
import { renderScrollersPage } from "./scrollers-page";

const SHARED_DIR = join(import.meta.dir, "..", "shared");

function renderPage(scenario: Scenario): { html: string; stylesheet: string } {
    if (scenario === "docs-button") return { html: renderDocsButtonPage(), stylesheet: "docs-button.css" };
    if (scenario === "scrollers") return { html: renderScrollersPage(), stylesheet: "scrollers.css" };
    return { html: renderCardsPage(CARDS_SCENARIOS[scenario]), stylesheet: "cards.css" };
}

export async function buildHtmlContender(): Promise<void> {
    for (const scenario of SCENARIOS) {
        const { html, stylesheet } = renderPage(scenario);
        const outputDir = join(DIST_DIR, "html", scenario);
        await Bun.write(join(outputDir, "index.html"), html);
        await Bun.write(join(outputDir, "styles.css"), Bun.file(join(SHARED_DIR, stylesheet)));
    }
}
