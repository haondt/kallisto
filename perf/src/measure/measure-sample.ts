import { chromium } from "playwright";
import { PERF_READY_EVENT } from "../ready";
import type { ScenarioConfig } from "../scenarios/scenario-configs";
import { CPU_THROTTLE_RATE, type Sample } from "../types";
import { installPageObservers, PERF_STATE_KEY, type PerfState } from "./page-observers";

const READY_TIMEOUT_MS = 60_000;
// Gives LCP, CLS and late tasks time to land before reading them
const SETTLE_MS = 1000;
const STATE_POLL_MS = 10;
const LONG_TASK_BLOCKING_THRESHOLD_MS = 50;
// Elements that components render only for their CSS, so they are never registered
const UNREGISTERED_BY_DESIGN = ["k-lite-frame", "k-thead", "k-tbody", "k-tr", "k-th", "k-td"];
// Kallisto elements say when they have rendered with the `ready` custom state, which other components don't have
const READY_STATE_PREFIX = "k-";
const SECONDS_TO_MS = 1000;

// One run in a fresh browser, so no heap or cache carries over between samples
export async function measureSample(url: string, { itemCount, interaction }: ScenarioConfig): Promise<Sample> {
    const browser = await chromium.launch();
    try {
        const context = await browser.newContext();
        const page = await context.newPage();
        const cdp = await context.newCDPSession(page);
        await cdp.send("Network.enable");
        await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
        await cdp.send("Emulation.setCPUThrottlingRate", { rate: CPU_THROTTLE_RATE });
        await cdp.send("Performance.enable");
        await cdp.send("HeapProfiler.enable");

        await page.addInitScript(installPageObservers, {
            readyEvent: PERF_READY_EVENT,
            expectedItemCount: itemCount,
            interactionAction: interaction.action,
            unregisteredByDesign: UNREGISTERED_BY_DESIGN,
            readyStatePrefix: READY_STATE_PREFIX,
        });
        await page.goto(url, { waitUntil: "load" });
        const readBrowserMetric = async (name: string) => {
            const { metrics } = await cdp.send("Performance.getMetrics");
            return metrics.find((metric) => metric.name === name)?.value ?? 0;
        };
        // Read the moment the page is painted, so style work that goes on after it, such as a spinner's animation, isn't
        // counted as the cost of loading
        let styleRecalcAtPaintedMs: number | null = null;
        const deadline = Date.now() + READY_TIMEOUT_MS;
        for (;;) {
            const { isReady, isPainted } = await page.evaluate((key) => {
                const state = (window as unknown as Record<string, PerfState>)[key];
                return { isReady: state?.readyTimeMs != null, isPainted: state?.paintedTimeMs != null };
            }, PERF_STATE_KEY);
            if (isPainted && styleRecalcAtPaintedMs === null) {
                styleRecalcAtPaintedMs = (await readBrowserMetric("RecalcStyleDuration")) * SECONDS_TO_MS;
            }
            if (isReady && isPainted) break;
            if (Date.now() > deadline) throw new Error(`${url} was not ready and painted within ${READY_TIMEOUT_MS} ms`);
            await page.waitForTimeout(STATE_POLL_MS);
        }
        await page.waitForTimeout(SETTLE_MS);

        await cdp.send("HeapProfiler.collectGarbage");
        const { metrics } = await cdp.send("Performance.getMetrics");
        const browserMetric = (name: string) => metrics.find((metric) => metric.name === name)?.value ?? 0;

        const { state, domNodes, shadowRoots } = await page.evaluate((key) => {
            let domNodes = 0;
            let shadowRoots = 0;
            const visit = (root: ParentNode) => {
                for (const element of root.querySelectorAll("*")) {
                    domNodes++;
                    if (element.shadowRoot) {
                        shadowRoots++;
                        visit(element.shadowRoot);
                    }
                }
            };
            visit(document);
            return { state: (window as unknown as Record<string, PerfState>)[key] as PerfState, domNodes, shadowRoots };
        }, PERF_STATE_KEY);

        await page.locator(interaction.selector).first().click();
        if (interaction.action === "type") await page.keyboard.press("a");
        await page.waitForFunction(
            (key) => (window as unknown as Record<string, PerfState>)[key]?.interactionLatencyMs != null,
            PERF_STATE_KEY,
            { timeout: READY_TIMEOUT_MS, polling: 50 },
        );
        const interactionLatencyMs = await page.evaluate(
            (key) => (window as unknown as Record<string, PerfState>)[key]?.interactionLatencyMs ?? 0,
            PERF_STATE_KEY,
        );

        const firstContentfulPaintMs = state.firstContentfulPaintMs ?? 0;
        const totalBlockingTimeMs = state.longTasks
            .filter((task) => task.startMs >= firstContentfulPaintMs)
            .reduce((sum, task) => sum + Math.max(0, task.durationMs - LONG_TASK_BLOCKING_THRESHOLD_MS), 0);

        return {
            lcpMs: state.largestContentfulPaintMs,
            cls: state.cumulativeLayoutShift,
            firstContentfulPaintMs,
            timeUntilReadyMs: state.readyTimeMs ?? 0,
            timeUntilPaintedMs: state.paintedTimeMs ?? 0,
            totalBlockingTimeMs,
            scriptMs: browserMetric("ScriptDuration") * SECONDS_TO_MS,
            layoutMs: browserMetric("LayoutDuration") * SECONDS_TO_MS,
            styleRecalcMs: styleRecalcAtPaintedMs ?? 0,
            heapUsedBytes: browserMetric("JSHeapUsedSize"),
            domNodes,
            shadowRoots,
            interactionLatencyMs,
        };
    } finally {
        await browser.close();
    }
}
