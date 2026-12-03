import type { Metric, Sample, Summary } from "../types";

export function summarizeValues(values: number[]): Summary {
    const sorted = [...values].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 === 0 ? ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2 : (sorted[middle] ?? 0);
    return { median, min: sorted[0] ?? 0, max: sorted[sorted.length - 1] ?? 0 };
}

export function summarizeSamples(samples: Sample[]): Record<Metric, Summary> {
    const first = samples[0];
    if (!first) throw new Error("summarizeSamples needs at least one sample");
    const metrics = Object.keys(first) as Metric[];
    return Object.fromEntries(
        metrics.map((metric) => [metric, summarizeValues(samples.map((sample) => sample[metric]))]),
    ) as Record<Metric, Summary>;
}
