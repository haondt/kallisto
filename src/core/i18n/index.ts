import type { Teardown } from "../function.ts";
import { en, plural } from "./languages/en/index.ts";

export { plural };

type Text = string | ((params: never, locale: string) => string);
type Key = keyof typeof en;
/** The keys of messages, which `t` turns into text. */
export type MessageKey = { [K in Key]: (typeof en)[K] extends Text ? K : never }[Key];
/** The keys of data that is not text, which `getLanguageData` reads. */
export type DataKey = Exclude<Key, MessageKey>;

type ParamsOf<K extends MessageKey> = (typeof en)[K] extends (params: infer P, locale: string) => string
    ? P
    : undefined;
// A parameter that is text may also be a message, which is translated first.
type Loose<P> = { [K in keyof P]: P[K] extends string ? P[K] | Message : P[K] };

/** A translatable message: its key and parameters, turned into text by `t` when it is shown. */
export class Message {
    constructor(
        readonly key: MessageKey,
        readonly params?: object,
    ) {}
}

export function msg<K extends MessageKey>(
    key: K,
    ...args: ParamsOf<K> extends undefined ? [] : [params: Loose<ParamsOf<K>>]
) {
    return new Message(key, args[0]);
}

/** What a translation gives for the keys it covers. The rest fall back to English. */
export type Translation = {
    [K in Key]?: (typeof en)[K] extends string
        ? string
        : (typeof en)[K] extends Text
          ? (params: ParamsOf<K & MessageKey>, locale: string) => string
          : (typeof en)[K];
};

/** A translation that covers every key. Write a language that ships with Kallisto `satisfies` this, so a missing key is an error. */
export type CompleteTranslation = Required<Translation>;

type Entry = string | ((params: object, locale: string) => string);

const translations = new Map<string, Translation>([["en", en]]);
const changes = new EventTarget();

function locale() {
    return document.documentElement.lang.toLowerCase();
}

// The tags a lookup tries, in order.
function lookup(tag: string) {
    return [tag, tag.split("-")[0] ?? "", "en"];
}

/**
 * Adds a translation for a language, like `"fr"` or `"pt-br"`, over any already there. Messages are looked up by the
 * `lang` of the `<html>` element: the exact tag, then the language alone, then English.
 */
export function registerTranslation(tag: string, translation: Translation) {
    const key = tag.toLowerCase();
    translations.set(key, { ...translations.get(key), ...translation });
    if (lookup(locale()).includes(key)) changes.dispatchEvent(new Event("change"));
}

let observer: MutationObserver | undefined;
let listeners = 0;

/**
 * Calls back when the text a page shows may have changed: the `lang` of the `<html>` element changed, or a translation
 * was registered for a language it uses. Returns a function that stops it.
 */
export function listenForLanguageChange(listener: () => void): Teardown {
    changes.addEventListener("change", listener);
    if (listeners++ === 0) {
        observer = new MutationObserver(() => changes.dispatchEvent(new Event("change")));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    }
    let stopped = false;
    return () => {
        if (stopped) return;
        stopped = true;
        changes.removeEventListener("change", listener);
        if (--listeners === 0) {
            observer?.disconnect();
            observer = undefined;
        }
    };
}

/** The data of the page's language, like `numberFormat`: the exact tag, then the language alone, then English. */
export function getLanguageData<K extends DataKey>(key: K): (typeof en)[K] {
    const found = lookup(locale())
        .map((candidate) => translations.get(candidate)?.[key])
        .find((entry) => entry !== undefined);
    return found as (typeof en)[K];
}

/** The text of a message, in the language of the `<html>` element. */
export function t(message: Message): string {
    const tag = locale();
    const entry = lookup(tag)
        .map((candidate) => translations.get(candidate)?.[message.key])
        .find((found) => found !== undefined) as Entry | undefined;
    if (entry === undefined) return message.key;
    if (typeof entry === "string") return entry;
    const params = Object.fromEntries(
        Object.entries(message.params ?? {}).map(([name, value]) => [
            name,
            value instanceof Message ? t(value) : value,
        ]),
    );
    return entry(params, tag || "en");
}
