// Every page dispatches this on `window` once its scenario is rendered, in whatever way is idiomatic for its framework.
// The harness listens for it and records the time.
export const PERF_READY_EVENT = "perf:ready";
