import { PERF_RESULTS } from "../../../../../perf/perf.ts";
import {
    type Contender,
    CPU_THROTTLE_RATE,
    type Metric,
    type Result,
    SCENARIOS,
    type Scenario,
} from "../../../../../perf/src/types.ts";
import { url } from "../../../config.ts";
import { Layout } from "../../layout.tsx";

const CONTENDER_NAMES: Record<Contender, { name: string }> = {
    "kallisto-bundled": {
        name: "Kallisto",
    },
    "kallisto-progressive": {
        name: "Kallisto (Progressive)",
    },
    "webawesome-bundled": {
        name: "Web Awesome",
    },
    vue: { name: "Vue" },
    next: { name: "Next.js" },
    html: { name: "Vanilla HTML" },
};

const SCENARIO_DESCRIPTIONS: Record<Scenario, { label: string; description: string }> = {
    "cards-1000": {
        label: "Cards (siblings)",
        description: "1000 cards in a list, each with a button, a chip and a text field",
    },
    "cards-nested": { label: "Cards (nested)", description: "100 of the same cards, each inside the previous one" },
    "docs-button": {
        label: "Documentation page",
        description:
            "A page documenting a button: a header, a sidebar, nine tables, nine code blocks and three matrices of 48 buttons",
    },
    scrollers: {
        label: "Scrolling regions",
        description:
            "410 scrolling regions, composed of lists with scrollers nested three deep, wide tables and wide code blocks",
    },
};

interface MetricColumn {
    name: string;
    description: string;
    read: (result: Result) => number;
    format: (value: number) => string;
}

function formatKilobytes(bytes: number) {
    return `${(bytes / 1024).toFixed(1)} KB`;
}
function formatMegabytes(bytes: number) {
    return `${(bytes / 1_000_000).toFixed(1)} MB`;
}
function readMedian(metric: Metric) {
    return (result: Result) => result.metrics[metric].median;
}

const METRIC_DESCRIPTIONS: MetricColumn[] = [
    {
        name: "Bundle size",
        description: "The JavaScript and CSS the page loads, gzipped",
        read: (result) => result.bundle.gzipBytes,
        format: formatKilobytes,
    },
    {
        name: "FCP",
        description: "When the first content is painted",
        read: readMedian("firstContentfulPaintMs"),
        format: formatTime,
    },
    {
        name: "LCP",
        description: "When the largest element is painted",
        read: readMedian("lcpMs"),
        format: formatTime,
    },
    {
        name: "Ready",
        description: "When the page reports it is done, in the way its framework does",
        read: readMedian("timeUntilReadyMs"),
        format: formatTime,
    },
    {
        name: "Painted",
        description: "When every item is rendered and two frames have been painted",
        read: readMedian("timeUntilPaintedMs"),
        format: formatTime,
    },
    {
        name: "TBT",
        description: "The time the main thread was blocked for more than 50 ms at a time, after FCP",
        read: readMedian("totalBlockingTimeMs"),
        format: formatTime,
    },
    {
        name: "Script",
        description: "The time spent running JavaScript",
        read: readMedian("scriptMs"),
        format: formatTime,
    },
    {
        name: "Heap",
        description: "The JavaScript heap in use, after a garbage collection",
        read: readMedian("heapUsedBytes"),
        format: formatMegabytes,
    },
    {
        name: "CLS",
        description: "How far the content moved after it was first painted",
        read: readMedian("cls"),
        format: (value) => value.toFixed(2),
    },
    {
        name: "Interaction",
        description: "The time from typing in a field or clicking, to the next frame",
        read: readMedian("interactionLatencyMs"),
        format: formatTime,
    },
];

const PERFORMANCE_PAGE_CONTENDERS: Contender[] = [
    "kallisto-bundled",
    "kallisto-progressive",
    "webawesome-bundled",
    "vue",
    "next",
    "html",
];
const RELATIVE_BASELINE: Contender = "kallisto-bundled";

function formatTime(milliseconds: number) {
    return milliseconds < 1000 ? `${Math.round(milliseconds)} ms` : `${(milliseconds / 1000).toFixed(2)} s`;
}

function formatMedian(result: Result, metric: Metric) {
    return formatTime(result.metrics[metric].median);
}

function renderRow(contender: Contender, scenario: Scenario) {
    const result = PERF_RESULTS[contender]?.[scenario];
    if (!result) return null;
    return (
        <k-tr>
            <k-td>{CONTENDER_NAMES[contender].name}</k-td>
            {METRIC_DESCRIPTIONS.map((metric) => (
                <k-td>{metric.format(metric.read(result))}</k-td>
            ))}
        </k-tr>
    );
}

function formatRatio(value: number, baseline: number) {
    return baseline === 0 ? "–" : `${value === baseline ? "1" : (value / baseline).toFixed(1)}x`;
}

function renderRelativeRow(contender: Contender, scenario: Scenario) {
    const result = PERF_RESULTS[contender]?.[scenario];
    const baseline = PERF_RESULTS[RELATIVE_BASELINE]?.[scenario];
    if (!result || !baseline) return null;
    return (
        <k-tr>
            <k-td>{CONTENDER_NAMES[contender].name}</k-td>
            {METRIC_DESCRIPTIONS.map((metric) => (
                <k-td>{formatRatio(metric.read(result), metric.read(baseline))}</k-td>
            ))}
        </k-tr>
    );
}

export default function Performance() {
    return (
        <Layout title="Performance" path="/about/performance">
            <k-section variant="title" label="Performance">
                <p>How pages built with Kallisto compare with the same pages built in other ways.</p>
            </k-section>

            <k-section label="Overview" link flex="column" gap="card">
                <p>
                    Each scenario is written using the frameworks idiomatic implementation. The scenarios are as
                    follows:
                    <ul class="list">
                        {SCENARIOS.map((scenario) => (
                            <li>
                                {SCENARIO_DESCRIPTIONS[scenario].label}: {SCENARIO_DESCRIPTIONS[scenario].description}
                            </li>
                        ))}
                    </ul>
                </p>
                <p>Each number is the median of 5 runs, with the CPU slowed down {CPU_THROTTLE_RATE}x.</p>
                <p>
                    Kallisto (Progressive) is Kallisto with{" "}
                    <a hx-boost="true" href={url("configuration/progressive-loading")}>
                        progressive loading
                    </a>{" "}
                    turned on.
                </p>
                <k-table>
                    <k-thead>
                        <k-tr>
                            <k-th wrap="nowrap">Painted</k-th>
                            {SCENARIOS.map((scenario) => (
                                <k-th wrap="nowrap">{SCENARIO_DESCRIPTIONS[scenario].label}</k-th>
                            ))}
                        </k-tr>
                    </k-thead>
                    <k-tbody>
                        {PERFORMANCE_PAGE_CONTENDERS.map((contender) => (
                            <k-tr>
                                <k-td>{CONTENDER_NAMES[contender].name}</k-td>
                                {SCENARIOS.map((scenario) => {
                                    const result = PERF_RESULTS[contender]?.[scenario];
                                    return <k-td>{result ? formatMedian(result, "timeUntilPaintedMs") : "–"}</k-td>;
                                })}
                            </k-tr>
                        ))}
                    </k-tbody>
                </k-table>
            </k-section>

            <k-section label="Results" link flex="column" gap="card">
                <k-tabbed-layout>
                    {SCENARIOS.map((scenario, index) => (
                        <k-tab name={scenario} active={index === 0}>
                            {SCENARIO_DESCRIPTIONS[scenario].label}
                        </k-tab>
                    ))}
                    {SCENARIOS.map((scenario) => (
                        <k-frame slot={scenario} flex="column" gap="card">
                            <k-table>
                                <k-thead>
                                    <k-tr>
                                        <k-th wrap="nowrap">Page</k-th>
                                        {METRIC_DESCRIPTIONS.map((metric) => (
                                            <k-th wrap="nowrap">
                                                <k-tooltip noflip align="start">
                                                    <p class="subtitle" slot="anchor">
                                                        {metric.name}
                                                    </p>
                                                    {metric.description}
                                                </k-tooltip>
                                            </k-th>
                                        ))}
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    {PERFORMANCE_PAGE_CONTENDERS.map((contender) => renderRow(contender, scenario))}
                                </k-tbody>
                            </k-table>
                        </k-frame>
                    ))}
                </k-tabbed-layout>
            </k-section>

            <k-section label="Relative results" link flex="column" gap="card">
                <k-tabbed-layout>
                    {SCENARIOS.map((scenario, index) => (
                        <k-tab name={scenario} active={index === 0}>
                            {SCENARIO_DESCRIPTIONS[scenario].label}
                        </k-tab>
                    ))}
                    {SCENARIOS.map((scenario) => (
                        <k-frame slot={scenario} flex="column" gap="card">
                            <k-table>
                                <k-thead>
                                    <k-tr>
                                        <k-th wrap="nowrap">Relative to {CONTENDER_NAMES[RELATIVE_BASELINE].name}</k-th>
                                        {METRIC_DESCRIPTIONS.map((metric) => (
                                            <k-th wrap="nowrap">
                                                <k-tooltip noflip align="start">
                                                    <p class="subtitle" slot="anchor">
                                                        {metric.name}
                                                    </p>
                                                    {metric.description}
                                                </k-tooltip>
                                            </k-th>
                                        ))}
                                    </k-tr>
                                </k-thead>
                                <k-tbody>
                                    {PERFORMANCE_PAGE_CONTENDERS.map((contender) =>
                                        renderRelativeRow(contender, scenario),
                                    )}
                                </k-tbody>
                            </k-table>
                        </k-frame>
                    ))}
                </k-tabbed-layout>
            </k-section>
        </Layout>
    );
}
