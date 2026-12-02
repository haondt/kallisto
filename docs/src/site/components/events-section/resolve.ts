import { type EventCatalog, type EventDescriptor, type EventOverrides, mergeDetail } from "./catalog.ts";
import { CONTROL_CATALOG, type ControlEntry } from "./control.tsx";
import { ON_OFF_CATALOG, type OnOffEntry } from "./on-off.tsx";
import { SELECT_CATALOG, type SelectEntry } from "./select.tsx";
import { STATUS_CATALOG, type StatusEntry } from "./status.tsx";

/** The catalogs a page can name events from. A new one goes here and in `EventEntry`. */
const CATALOGS: EventCatalog[] = [ON_OFF_CATALOG, STATUS_CATALOG, CONTROL_CATALOG, SELECT_CATALOG];

/** An event from a catalog, or one written out in full. */
export type EventEntry = OnOffEntry | StatusEntry | ControlEntry | SelectEntry | EventDescriptor;

function mergeOptions(base: EventOverrides | undefined, over: EventOverrides): EventOverrides {
    return { ...base, ...over, detail: mergeDetail(base?.detail, over.detail) };
}

function withoutSelector(entry: object): EventOverrides {
    const { event: _event, family: _family, ...options } = entry as { event?: unknown; family?: unknown };
    return options;
}

function describeStandardEvent(type: string, options: EventOverrides): EventDescriptor {
    const catalog = CATALOGS.find(({ classes }) => classes.some((eventClass) => eventClass.type === type));
    if (!catalog) throw new Error(`No catalog has the event ${type}`);
    const described = catalog.describe(type, options);
    return {
        ...described,
        ...(options.cancelEffect !== undefined && { cancelEffect: options.cancelEffect }),
        ...(options.description !== undefined && { description: options.description }),
        detail: mergeDetail(described.detail, options.detail),
    };
}

/** The entries as descriptors: the standard events merged, in the order given, then the rest. */
export function resolveEvents(entries: EventEntry[]): EventDescriptor[] {
    const standardOptions = new Map<string, EventOverrides>();
    const written: EventDescriptor[] = [];
    function add(type: string, options: EventOverrides) {
        standardOptions.set(type, mergeOptions(standardOptions.get(type), options));
    }
    for (const entry of entries) {
        if (typeof entry === "function") add(entry.type, {});
        else if ("event" in entry) add(entry.event.type, withoutSelector(entry));
        else if ("family" in entry) {
            const family = CATALOGS.find(({ families }) => entry.family in families)?.families[entry.family];
            if (!family) throw new Error(`No catalog has the event family ${entry.family}`);
            for (const member of family) add(member.type, withoutSelector(entry));
        } else written.push(entry);
    }
    const standard = [...standardOptions].map(([type, options]) => describeStandardEvent(type, options));
    return [...standard, ...written].sort(compareEventNames);
}

// Names compare by their last segment first, then back towards the `k`: `k:after:on` sorts by `on`, then `after`, then
// `k`. On the middle segment, `before` comes before `after`.
const SEGMENT_ORDER = { before: 0, after: 1 } as Record<string, number>;
const OTHER_SEGMENT_RANK = 2;

function compareEventNames(a: EventDescriptor, b: EventDescriptor) {
    const aSegments = a.name.split(":").reverse();
    const bSegments = b.name.split(":").reverse();
    for (let index = 0; index < Math.min(aSegments.length, bSegments.length); index++) {
        const aSegment = aSegments[index]!;
        const bSegment = bSegments[index]!;
        if (aSegment === bSegment) continue;
        if (index === 1) {
            const rankDifference =
                (SEGMENT_ORDER[aSegment] ?? OTHER_SEGMENT_RANK) - (SEGMENT_ORDER[bSegment] ?? OTHER_SEGMENT_RANK);
            if (rankDifference !== 0) return rankDifference;
        }
        return aSegment.localeCompare(bSegment);
    }
    return aSegments.length - bSegments.length;
}
