/** Whether a cron field's distinct values are every value the field can hold, which an expression writes as `*`. */
export function matchesEveryValue(values: number[], min: number, max: number) {
    return values.length === max - min + 1;
}
