import type { Children } from "@kitajs/html";

export type DetailField = { name: string; description: Children };

export type EventDescriptor = {
    name: string;
    detail?: DetailField[];
    /** What cancelling the event does. Left out when the event can't be cancelled. */
    cancelEffect?: Children;
    description?: Children;
};

/** What a page can change about any standard event. Whatever it leaves out is the catalog's. */
export type EventOverrides = {
    cancelEffect?: Children;
    description?: Children;
    /** A field with the name of one of the catalog's replaces it, and any other is added. */
    detail?: DetailField[];
};

/**
 * A set of standard events that a page can list by name: what each says, and the options that fill in its sentences.
 * `EventOverrides` are applied over whatever it describes.
 */
export type EventCatalog<Options extends EventOverrides = EventOverrides> = {
    classes: readonly { readonly type: string }[];
    /** Each name stands for the classes that share it. */
    families: Record<string, readonly { readonly type: string }[]>;
    /** The event `type` as `options` describe it. */
    describe(type: string, options: Options): EventDescriptor;
};

export function mergeDetail(base: DetailField[] = [], over: DetailField[] = []) {
    const merged = [...base];
    for (const field of over) {
        const index = merged.findIndex((existing) => existing.name === field.name);
        if (index === -1) merged.push(field);
        else merged[index] = field;
    }
    return merged;
}
