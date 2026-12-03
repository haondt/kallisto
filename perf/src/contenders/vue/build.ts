import { join } from "node:path";
import vue from "@vitejs/plugin-vue";
import { build } from "vite";
import { DIST_DIR } from "../../paths";
import { CARDS_SCENARIOS } from "../../scenarios/cards";
import { SCENARIOS, type Scenario } from "../../types";

// Vite builds from the folder of the generated pages. Each page mounts its own app, whose entry is the script it loads
const PAGES_DIR = join(import.meta.dir, ".generated");

function renderMountPoint(scenario: Scenario): { entry: string; mountPoint: string } {
    if (scenario === "docs-button") return { entry: "main-docs-button.ts", mountPoint: `<div id="app"></div>` };
    if (scenario === "scrollers") return { entry: "main-scrollers.ts", mountPoint: `<div id="app"></div>` };
    const { cardCount, arrangement } = CARDS_SCENARIOS[scenario];
    return {
        entry: "main-cards.ts",
        mountPoint: `<div id="app" data-card-count="${cardCount}" data-arrangement="${arrangement}"></div>`,
    };
}

export async function buildVueContender(): Promise<void> {
    const input: Record<string, string> = {};
    for (const scenario of SCENARIOS) {
        const page = join(PAGES_DIR, scenario, "index.html");
        const { entry, mountPoint } = renderMountPoint(scenario);
        await Bun.write(
            page,
            `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${scenario}</title>
</head>
<body>
${mountPoint}
<script type="module" src="../../${entry}"></script>
</body>
</html>
`,
        );
        input[scenario] = page;
    }
    await build({
        root: PAGES_DIR,
        base: "./",
        logLevel: "warn",
        plugins: [vue()],
        build: { outDir: join(DIST_DIR, "vue"), emptyOutDir: true, rollupOptions: { input } },
    });
}
