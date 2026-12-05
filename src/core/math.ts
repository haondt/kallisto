export type Box = { left: number; top: number; right: number; bottom: number };

/** Whether two boxes share any area. Boxes that only touch don't. */
export function boxesOverlap(a: Box, b: Box) {
    return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
}

/** The area all of `boxes` share, or null without any. It has no area if they don't overlap. */
export function intersectBoxes(boxes: Box[]): Box | null {
    if (!boxes.length) return null;
    return boxes.reduce((shared, box) => ({
        left: Math.max(shared.left, box.left),
        top: Math.max(shared.top, box.top),
        right: Math.min(shared.right, box.right),
        bottom: Math.min(shared.bottom, box.bottom),
    }));
}

/** `value`, moved the least it takes to be between `min` and `max`. It is `min` if `min` is above `max`. */
export function clamp(value: number, min: number, max: number) {
    return Math.max(min, Math.min(value, max));
}

/** Where a span of `size` starts, moved the least it takes to stay between `min` and `max`. It starts at `min` if it can't fit. */
export function clampSpan(start: number, size: number, min: number, max: number) {
    return clamp(start, min, max - size);
}

export function isConsecutive(values: number[]) {
    return values.length > 1 && values.every((v, i) => v === values[0]! + i);
}

/** The step of values that start at `min` and repeat evenly. With `wraps`, the gaps also stay the same across the wrap. */
export function getStepOf(values: number[], min: number, max: number, wraps = true) {
    if (values.length < 2 || values[0] !== min) return 0;
    const by = values[1]! - min;
    return values.every((v, i) => v === min + i * by) && (!wraps || (max - min + 1) % by === 0) ? by : 0;
}

/** `n` to `decimals` places, without the float surprises of `toFixed`. */
export function roundToDecimals(n: number, decimals: number): number {
    const [mantissa, exponent = "0"] = `${n}`.split("e");
    const shifted = Math.round(Number(`${mantissa}e${Number(exponent) + decimals}`));
    const rounded = Number(`${shifted}e${-decimals}`);
    return Number.isNaN(rounded) ? n : rounded;
}

/** `count` whole numbers in a row, starting at `start`. */
export function getRangeFrom(start: number, count: number) {
    return Array.from({ length: count }, (_, i) => start + i);
}
