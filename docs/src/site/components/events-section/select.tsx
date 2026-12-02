import type { Children } from "@kitajs/html";
import { KAfterSelectEvent, KBeforeSelectEvent, KTriggerSelectEvent } from "../../../../../src/core/events/common.ts";
import type { EventCatalog, EventDescriptor, EventOverrides } from "./catalog.ts";

const SELECT_CLASSES = [KBeforeSelectEvent, KAfterSelectEvent, KTriggerSelectEvent];
const SELECT_FAMILIES = { select: SELECT_CLASSES } as const;

type SelectClass = (typeof SELECT_CLASSES)[number];

export type SelectOptions = EventOverrides & {
    /** What gets picked, in the `item` rows: "the tab that was picked". */
    subject: Children;
};

/** The select events: the class of one, `{ event, ...options }`, or `{ family: "select", ...options }` for all three. */
export type SelectEntry =
    | SelectClass
    | ({ event: SelectClass } & SelectOptions)
    | ({ family: keyof typeof SELECT_FAMILIES } & SelectOptions);

const STATE_VALUES = (
    <>
        <k-code>"active"</k-code> or <k-code>"inactive"</k-code>
    </>
);

function describeItem(subject: Children) {
    return {
        name: "item",
        description: <>the {subject} that was picked</>,
    };
}

const SENTENCES: Record<string, (subject: Children) => EventDescriptor> = {
    [KBeforeSelectEvent.type]: (subject) => ({
        name: KBeforeSelectEvent.type,
        detail: [
            describeItem(subject),
            { name: "desiredState", description: <>{STATE_VALUES}, the state the item is about to have</> },
        ],
        cancelEffect: "Keeps the item's state as it is.",
        description: <>Fires when the item is chosen, before its state changes.</>,
    }),
    [KAfterSelectEvent.type]: (subject) => ({
        name: KAfterSelectEvent.type,
        detail: [describeItem(subject), { name: "state", description: <>{STATE_VALUES}, the state it now has</> }],
        description: <>Fires after the item's state has changed.</>,
    }),
    [KTriggerSelectEvent.type]: (subject) => ({
        name: KTriggerSelectEvent.type,
        detail: [
            { name: "item", description: <>A {subject}, an extended selector, or an array of either</> },
            {
                name: "desiredState",
                description: (
                    <>
                        {STATE_VALUES}. Defaults to <k-code>"active"</k-code>
                    </>
                ),
            },
        ],
        description: "Selects all the given items.",
    }),
};

export const SELECT_CATALOG = {
    classes: SELECT_CLASSES,
    families: SELECT_FAMILIES,
    describe(type, { subject }) {
        if (!subject) throw new Error(`The standard event ${type} needs a subject`);
        return SENTENCES[type]!(subject);
    },
} satisfies EventCatalog<SelectOptions>;
