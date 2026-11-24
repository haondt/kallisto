import type { CronSchedule } from "../../../cron.ts";
import { getStepOf, isConsecutive } from "../../../math.ts";
import type { QuantityType } from "../../../quantity.ts";
import { matchesEveryValue } from "../../cron-fields.ts";

// The English messages, and the shape every translation has. An entry is a string, or a function of its parameters and the
// locale, for what depends on a number (see `plural`) or on word order, or data that is not text (see `data`).
type Entry = string | ((params: never, locale: string) => string) | object;

/** How numbers are written: the decimal separator. A `.` is read as a decimal point in every language. */
export interface NumberFormat {
    decimal: "." | ",";
}

/**
 * The names of units, by type and then by the unit's English symbol: its symbol in the language, then any other spellings.
 * The English symbols are always read too.
 */
export type UnitNames = Partial<Record<QuantityType, Record<string, string[]>>>;

const numberFormat: NumberFormat = { decimal: "." };
const units: UnitNames = {};

/** Picks the form of a word that goes with a count, by the locale's plural rules. */
export function plural(
    locale: string,
    count: number,
    forms: { other: string } & Partial<Record<Intl.LDMLPluralRule, string>>,
) {
    let rules: Intl.PluralRules;
    try {
        rules = new Intl.PluralRules(locale || "en");
    } catch {
        rules = new Intl.PluralRules("en");
    }
    return forms[rules.select(count)] ?? forms.other;
}

function characters(locale: string, n: number) {
    return plural(locale, n, { one: "character", other: "characters" });
}

// What a cron schedule means, in English. A translation writes its own, since the sentences differ by language.
function two(n: number) {
    return String(n).padStart(2, "0");
}
function list(items: string[]) {
    return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

const NAMES = {
    weekdays: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    months: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
    ],
};

// Runs of three or more in a row read as "A through B".
function names(values: number[], all: string[], offset: number) {
    const items: string[] = [];
    for (let i = 0; i < values.length; ) {
        let j = i;
        while (values[j + 1] === values[j]! + 1) j++;
        if (j - i >= 2) items.push(`${all[values[i]! - offset]} through ${all[values[j]! - offset]}`);
        else for (let k = i; k <= j; k++) items.push(all[values[k]! - offset]!);
        i = j + 1;
    }
    return list(items);
}

function atTime(s: CronSchedule) {
    const { minutes: m, hours: h } = s;
    const mAll = matchesEveryValue(m, 0, 59);
    const hAll = matchesEveryValue(h, 0, 23);
    const mStep = getStepOf(m, 0, 59);
    const hStep = getStepOf(h, 0, 23);
    function when(minute: string) {
        return hStep
            ? `${minute} every ${hStep} hours`
            : isConsecutive(h)
              ? `${minute}, between ${two(h[0]!)}:00 and ${two(h.at(-1)!)}:59`
              : `${minute}, during hours ${list(h.map(String))}`;
    }
    if (mAll && hAll) return "every minute";
    if (hAll) {
        if (mStep) return `every ${mStep} minutes`;
        if (m.length === 1) return m[0] === 0 ? "every hour" : `at minute ${m[0]} past every hour`;
        return `at minutes ${list(m.map(String))} past every hour`;
    }
    if (m.length === 1 && hStep)
        return m[0] === 0 ? `every ${hStep} hours` : `at minute ${m[0]} past every ${hStep} hours`;
    if (m.length === 1 && isConsecutive(h))
        return `every hour from ${two(h[0]!)}:${two(m[0]!)} through ${two(h.at(-1)!)}:${two(m[0]!)}`;
    if (!mAll && !mStep && h.length * m.length <= 6)
        return `at ${list(h.flatMap((hour) => m.map((minute) => `${two(hour)}:${two(minute)}`)))}`;
    if (mAll) return when("every minute");
    if (mStep) return when(`every ${mStep} minutes`);
    return when(`at minute${m.length > 1 ? "s" : ""} ${list(m.map(String))}`);
}

function inTheDay(s: CronSchedule) {
    const dayFull = matchesEveryValue(s.days, 1, 31);
    const weekdayFull = matchesEveryValue(s.weekdays, 0, 6);
    function days() {
        const by = getStepOf(s.days, 1, 31, false);
        if (isConsecutive(s.days)) return `on days ${s.days[0]} through ${s.days.at(-1)} of the month`;
        if (by) return `every ${by} days`;
        return `on day${s.days.length > 1 ? "s" : ""} ${list(s.days.map(String))} of the month`;
    }
    function weekdays() {
        const text = names(s.weekdays, NAMES.weekdays, 0);
        if (text === "Sunday and Saturday") return "on weekends";
        return / through /.test(text) && !/,| and /.test(text) ? text : `on ${text}`;
    }
    if (dayFull && weekdayFull) return "every day";
    if (weekdayFull) return days();
    if (dayFull) return weekdays();
    return s.either ? `${days()} or ${weekdays()}` : `${days()}, ${weekdays()}`;
}

function sentence(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function describe(s: CronSchedule): string {
    let time = atTime(s);
    if (s.seconds.length !== 1 || s.seconds[0] !== 0) {
        const by = getStepOf(s.seconds, 0, 59);
        const seconds = matchesEveryValue(s.seconds, 0, 59)
            ? "every second"
            : by
              ? `every ${by} seconds`
              : `at second${s.seconds.length > 1 ? "s" : ""} ${list(s.seconds.map(String))}`;
        time =
            time === "every minute"
                ? seconds.startsWith("every")
                    ? seconds
                    : `${seconds} of every minute`
                : `${seconds}, ${time}`;
    }
    const day = inTheDay(s);
    const parts = [time];
    if (day !== "every day" || !time.includes("every")) parts.push(day);
    if (!matchesEveryValue(s.months, 1, 12)) parts.push(`in ${names(s.months, NAMES.months, 1)}`);
    return sentence(parts.join(", "));
}

export const en = {
    // A control's own rules
    valueMissing: "This field is required.",
    valueMissingCheckbox: "This box must be checked.",
    valueMissingFile: "A file is required.",
    valueMissingSelect: "An option is required.",
    typeMismatchEmail: "Enter a valid email address.",
    typeMismatchUrl: "Enter a valid URL.",
    patternMismatch: "Doesn't match the required format.",
    tooShort: ({ min }: { min: number }, locale: string) => `Must be at least ${min} ${characters(locale, min)}.`,
    tooLong: ({ max }: { max: number }, locale: string) => `Must be at most ${max} ${characters(locale, max)}.`,
    // `k-number-control`: what to enter, for each type
    enterNumber: "Enter a number",
    enterPercent: "Enter a percentage",
    enterBytes: "Enter a size (12G)",
    enterTimespan: "Enter a duration (1h30m)",
    enterMass: "Enter a weight (500g)",
    enterVolume: "Enter a volume (250ml)",
    rangeUnderflow: ({ limit }: { limit: string }) => `Must be at least ${limit}`,
    rangeOverflow: ({ limit }: { limit: string }) => `Must be at most ${limit}`,
    // `k-cron-control`
    fieldSecond: "Second",
    fieldMinute: "Minute",
    fieldHour: "Hour",
    fieldDay: "Day",
    fieldMonth: "Month",
    fieldWeekday: "Weekday",
    cronFieldCount: ({ count, seconds }: { count: number; seconds: boolean }) =>
        `Expected ${count} fields: ${seconds ? "second " : ""}minute hour day month weekday`,
    cronEmptyPart: ({ field }: { field: string }) => `${field} has an empty part`,
    cronBadRange: ({ field, range }: { field: string; range: string }) => `${field} has a bad range, ${range}`,
    cronOutOfRange: ({ field, min, max, names }: { field: string; min: number; max: number; names?: string }) =>
        `${field} must be ${min}-${max}${names ? ` or ${names}` : ""}`,
    cronBackwards: ({ field, range }: { field: string; range: string }) => `${field} range ${range} runs backwards`,
    cronStep: ({ field }: { field: string }) => `${field} step must be 1 or more`,
    cronNever: "That date never happens",
    describeCron: ({ schedule }: { schedule: CronSchedule }) => describe(schedule),
    nextRuns: "Next runs",
    // Text a component shows when it is given none of its own
    filePlaceholder: "Choose a file...",
    selectPlaceholder: "Select...",
    selectNoResults: "No results",
    selectSearch: "Search",
    selectCount: ({ count }: { count: number }) => `${count} selected`,
    chipRemove: "Remove",
    spinnerLabel: "Loading",
    copyButtonLabel: "Copy",
    copyButtonCopied: "Copied",
    cardInfo: "Info",
    cardAttention: "Attention",
    cardSuccess: "Success",
    cardImportant: "Important",
    cardWarning: "Warning",
    cardDanger: "Danger",
    cardSecret: "Secret",
    tocLabel: "Table of contents",
    sectionLink: "Link to this section",
    pageOpenMenu: "Open menu",
    pageMenu: "Menu",
    pageExpandSidebar: "Expand sidebar",
    pageCollapseSidebar: "Collapse sidebar",
    // Units and numbers, for `k-number-control`
    numberFormat,
    units,
} satisfies Record<string, Entry>;
