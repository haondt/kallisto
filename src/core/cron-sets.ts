/** Whether a set of values holds every value from `min` to `max`. */
export function full(a: number[], min: number, max: number) {
    return a.length === max - min + 1;
}

export function consecutive(a: number[]) {
    return a.length > 1 && a.every((v, i) => v === a[0]! + i);
}

/** The step of values that start at `min` and repeat evenly. With `wraps`, the gaps also stay the same across the wrap. */
export function step(a: number[], min: number, max: number, wraps = true) {
    if (a.length < 2 || a[0] !== min) return 0;
    const by = a[1]! - min;
    return a.every((v, i) => v === min + i * by) && (!wraps || (max - min + 1) % by === 0) ? by : 0;
}
