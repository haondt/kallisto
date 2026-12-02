import {
    KAfterOffEvent,
    KAfterOnEvent,
    KBeforeOffEvent,
    KBeforeOnEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
} from "../../../../../src/core/events/common.ts";
import type { EventCatalog, EventDescriptor, EventOverrides } from "./catalog.ts";

/** The forms of the verb for one direction, as the sentences use them: "show", "shows", "shown", "showing". */
export type VerbForms = {
    /** "Tells the menu to show" */
    infinitive: string;
    /** "Fires before the menu shows" */
    thirdPerson: string;
    /** "Fires after the menu has shown" */
    pastParticiple: string;
    /** "Keeps the menu showing" */
    state: string;
};

/** The words for turning on and for turning off, for whatever the event is about. */
export type Wording = { on: VerbForms; off: VerbForms };

const TURN_ON_OFF: Wording = {
    on: { infinitive: "turn on", thirdPerson: "turns on", pastParticiple: "turned on", state: "turned on" },
    off: { infinitive: "turn off", thirdPerson: "turns off", pastParticiple: "turned off", state: "turned off" },
};

export type OnOffOptions = EventOverrides & {
    /** What the event is about, in the sentences: "the menu shows". */
    subject?: string;
    /** Whether the subject is plural: "the rows show" and "the rows have shown". */
    plural?: boolean;
    /** The words for turning on and off. Without it, "turn on" and "turn off". */
    wording?: Wording;
};

const ON_OFF_CLASSES = [
    KBeforeOnEvent,
    KAfterOnEvent,
    KBeforeOffEvent,
    KAfterOffEvent,
    KTriggerOnEvent,
    KTriggerOffEvent,
    KTriggerToggleEvent,
];
const ON_OFF_FAMILIES = {
    on: [KBeforeOnEvent, KAfterOnEvent, KTriggerOnEvent],
    off: [KBeforeOffEvent, KAfterOffEvent, KTriggerOffEvent],
    "on-off": ON_OFF_CLASSES,
} as const;

type OnOffClass = (typeof ON_OFF_CLASSES)[number];
type OnOffFamily = keyof typeof ON_OFF_FAMILIES;

/** The on and off events: the class of one, `{ event, ...options }`, or `{ family, ...options }` for several at once. */
export type OnOffEntry = OnOffClass | ({ event: OnOffClass } & OnOffOptions) | ({ family: OnOffFamily } & OnOffOptions);

const REASON_FIELD = {
    name: "reason",
    description: (
        <>
            A slug-like <k-code>string | null</k-code> description of the source, e.g. <k-code>"scroll"</k-code> if a
            scrolling event caused the event to be dispatched.
        </>
    ),
};

/** The words of a sentence for one subject, with the verb agreeing with it. */
type Sentence = {
    subject: string;
    on: VerbForms;
    off: VerbForms;
    /** The third person singular, or the infinitive for a plural subject: "shows", "show" */
    presentOn: string;
    presentOff: string;
    has: string;
    /** "it's" or "they're" */
    itIs: string;
};

function buildSentence({ subject, plural = false, wording = TURN_ON_OFF }: OnOffOptions, type: string): Sentence {
    if (!subject) throw new Error(`The standard event ${type} needs a subject`);
    return {
        subject,
        on: wording.on,
        off: wording.off,
        presentOn: plural ? wording.on.infinitive : wording.on.thirdPerson,
        presentOff: plural ? wording.off.infinitive : wording.off.thirdPerson,
        has: plural ? "have" : "has",
        itIs: plural ? "they're" : "it's",
    };
}

const SENTENCES: Record<string, (sentence: Sentence) => EventDescriptor> = {
    [KBeforeOnEvent.type]: ({ subject, off, presentOn }) => ({
        name: KBeforeOnEvent.type,
        detail: [REASON_FIELD],
        cancelEffect: `Keeps the ${subject} ${off.state}.`,
        description: `Fires before the ${subject} ${presentOn}.`,
    }),
    [KAfterOnEvent.type]: ({ subject, has, on }) => ({
        name: KAfterOnEvent.type,
        detail: [REASON_FIELD],
        description: `Fires after the ${subject} ${has} ${on.pastParticiple}.`,
    }),
    [KBeforeOffEvent.type]: ({ subject, on, presentOff }) => ({
        name: KBeforeOffEvent.type,
        detail: [REASON_FIELD],
        cancelEffect: `Keeps the ${subject} ${on.state}.`,
        description: `Fires before the ${subject} ${presentOff}.`,
    }),
    [KAfterOffEvent.type]: ({ subject, has, off }) => ({
        name: KAfterOffEvent.type,
        detail: [REASON_FIELD],
        description: `Fires after the ${subject} ${has} ${off.pastParticiple}.`,
    }),
    [KTriggerOnEvent.type]: ({ subject, on }) => ({
        name: KTriggerOnEvent.type,
        detail: [REASON_FIELD],
        description: `Tells the ${subject} to ${on.infinitive}.`,
    }),
    [KTriggerOffEvent.type]: ({ subject, off }) => ({
        name: KTriggerOffEvent.type,
        detail: [REASON_FIELD],
        description: `Tells the ${subject} to ${off.infinitive}.`,
    }),
    [KTriggerToggleEvent.type]: ({ subject, on, off, itIs }) => ({
        name: KTriggerToggleEvent.type,
        detail: [REASON_FIELD],
        description: `Tells the ${subject} to ${on.infinitive} if ${itIs} ${off.state}, or ${off.infinitive} if ${itIs} ${on.state}.`,
    }),
};

export const ON_OFF_CATALOG = {
    classes: ON_OFF_CLASSES,
    families: ON_OFF_FAMILIES,
    describe(type, options) {
        return SENTENCES[type]!(buildSentence(options, type));
    },
} satisfies EventCatalog<OnOffOptions>;
