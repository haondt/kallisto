// Slows the CPU so differences between contenders are larger than the noise
export const CPU_THROTTLE_RATE = 4;

export const CONTENDERS = ["kallisto-bundled", "kallisto-progressive", "webawesome-bundled", "vue", "next", "html"] as const;
export type Contender = (typeof CONTENDERS)[number];

export const SCENARIOS = ["cards-1000", "cards-nested", "docs-button", "scrollers"] as const;
export type Scenario = (typeof SCENARIOS)[number];

export interface Sample {
    lcpMs: number;
    cls: number;
    firstContentfulPaintMs: number;
    timeUntilReadyMs: number;
    timeUntilPaintedMs: number;
    totalBlockingTimeMs: number;
    scriptMs: number;
    layoutMs: number;
    styleRecalcMs: number;
    heapUsedBytes: number;
    domNodes: number;
    shadowRoots: number;
    interactionLatencyMs: number;
}

export type Metric = keyof Sample;

export interface Summary {
    median: number;
    min: number;
    max: number;
}

export interface BundleSize {
    rawBytes: number;
    gzipBytes: number;
    brotliBytes: number;
}

export interface Result {
    bundle: BundleSize;
    metrics: Record<Metric, Summary>;
}

export type Results = Partial<Record<Contender, Partial<Record<Scenario, Result>>>>;
