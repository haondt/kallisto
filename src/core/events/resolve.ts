import { splitTokens } from "../string.ts";

export type EventClass = { readonly type: string };

/** The event names in a whitespace-separated attribute value. */
export function resolveEvents(names: string): (string | EventClass)[] {
    return splitTokens(names);
}

/** The event names in a whitespace-separated attribute value, as type strings. */
export function resolveEventTypes(names: string): string[] {
    return splitTokens(names);
}
