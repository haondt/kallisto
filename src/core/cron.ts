import { Message, msg } from "./i18n/index.ts";

/** A parsed cron expression: for each field, the values it runs at. */
export interface CronSchedule {
    seconds: number[];
    minutes: number[];
    hours: number[];
    days: number[];
    months: number[];
    /** 0 to 6, Sunday is 0. */
    weekdays: number[];
    /** Whether a day and a weekday are both given, in which case a time that fits either one runs. */
    either: boolean;
    /** The expression with aliases expanded, names in capitals and single spaces. */
    text: string;
}

/** `error` is a message, which `t` turns into text. */
export type CronResult = { schedule: CronSchedule } | { error: Message };

export interface CronOptions {
    /** A seconds field in front of the usual five. */
    seconds?: boolean;
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

interface Field {
    label: Message;
    min: number;
    max: number;
    names?: string[];
    /** The value of the first name. */
    first?: number;
}

const FIELDS: Field[] = [
    { label: msg("fieldSecond"), min: 0, max: 59 },
    { label: msg("fieldMinute"), min: 0, max: 59 },
    { label: msg("fieldHour"), min: 0, max: 23 },
    { label: msg("fieldDay"), min: 1, max: 31 },
    { label: msg("fieldMonth"), min: 1, max: 12, names: MONTHS, first: 1 },
    { label: msg("fieldWeekday"), min: 0, max: 7, names: WEEKDAYS, first: 0 },
];

const ALIASES: Record<string, string> = {
    "@yearly": "0 0 1 1 *",
    "@annually": "0 0 1 1 *",
    "@monthly": "0 0 1 * *",
    "@weekly": "0 0 * * 0",
    "@daily": "0 0 * * *",
    "@midnight": "0 0 * * *",
    "@hourly": "0 * * * *",
};

function rangeMessage(f: Field) {
    return msg("cronOutOfRange", {
        field: f.label,
        min: f.min,
        max: f.max,
        names: f.names ? `${f.names[0]}-${f.names.at(-1)}` : undefined,
    });
}

function value(token: string, f: Field): number | null {
    if (/^\d+$/.test(token)) return Number(token);
    const i = f.names?.indexOf(token.toUpperCase()) ?? -1;
    return i < 0 ? null : i + (f.first ?? 0);
}

function parseField(text: string, f: Field): number[] | Message {
    const found = new Set<number>();
    for (const item of text.split(",")) {
        const [range, step, ...extra] = item.split("/");
        if (!range || extra.length || step === "") return msg("cronEmptyPart", { field: f.label });
        const top = f.max === 7 ? 6 : f.max;
        let low: number | null;
        let high: number | null;
        if (range === "*") {
            [low, high] = [f.min, top];
        } else {
            const [from, to, ...more] = range.split("-");
            if (more.length) return msg("cronBadRange", { field: f.label, range });
            low = value(from!, f);
            high = to === undefined ? (step === undefined ? low : top) : value(to, f);
        }
        if (low === null || high === null || low < f.min || low > f.max || high < f.min || high > f.max)
            return rangeMessage(f);
        if (low > high) return msg("cronBackwards", { field: f.label, range });
        const by = step === undefined ? 1 : Number(step);
        if (!Number.isInteger(by) || by < 1) return msg("cronStep", { field: f.label });
        for (let v = low; v <= high; v += by) found.add(f.max === 7 && v === 7 ? 0 : v);
    }
    return [...found].sort((a, b) => a - b);
}

/** The schedule an expression means, or why it doesn't mean one. */
export function parseCron(text: string, { seconds = false }: CronOptions = {}): CronResult {
    let source = text.trim().replace(/\s+/g, " ");
    const alias = ALIASES[source.toLowerCase()];
    if (alias) source = seconds ? `0 ${alias}` : alias;
    const parts = source.split(" ");
    const want = seconds ? 6 : 5;
    if (!source || parts.length !== want) return { error: msg("cronFieldCount", { count: want, seconds }) };
    const fields = seconds ? FIELDS : FIELDS.slice(1);
    const sets: number[][] = [];
    for (const [i, part] of parts.entries()) {
        const set = parseField(part, fields[i]!);
        if (set instanceof Message) return { error: set };
        sets.push(set);
    }
    if (!seconds) sets.unshift([0]);
    const [secondsSet, minutes, hours, days, months, weekdays] = sets as [
        number[],
        number[],
        number[],
        number[],
        number[],
        number[],
    ];
    const either = !parts.at(-3)!.startsWith("*") && !parts.at(-1)!.startsWith("*");
    if (!either && !months.some((m) => days.some((d) => d <= DAYS_IN_MONTH[m - 1]!)))
        return { error: msg("cronNever") };
    return {
        schedule: {
            seconds: secondsSet,
            minutes,
            hours,
            days,
            months,
            weekdays,
            either,
            text: parts.join(" ").toUpperCase(),
        },
    };
}

/** The expression normalized, or null if it isn't one. */
export function normalizeCron(text: string, options?: CronOptions): string | null {
    const result = parseCron(text, options);
    return "schedule" in result ? result.schedule.text : null;
}

const DAY = 86400000;
const formats = new Map<string, Intl.DateTimeFormat>();

// The wall clock in a zone at an instant, as a number of milliseconds as if it were UTC.
function wall(ms: number, timeZone: string): number {
    let f = formats.get(timeZone);
    if (!f) {
        f = new Intl.DateTimeFormat("en-US", {
            timeZone,
            hourCycle: "h23",
            year: "numeric",
            month: "numeric",
            day: "numeric",
            hour: "numeric",
            minute: "numeric",
            second: "numeric",
        });
        formats.set(timeZone, f);
    }
    const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, Number(x.value)]));
    return Date.UTC(p.year!, p.month! - 1, p.day, p.hour, p.minute, p.second);
}

function offset(ms: number, timeZone: string) {
    return wall(ms, timeZone) - Math.floor(ms / 1000) * 1000;
}

// The instant of a wall clock time. A time that happens twice is its first; one that never happens is the moment the clock
// jumps over it.
function instant(at: number, timeZone: string): number {
    const before = offset(at - DAY, timeZone);
    const after = offset(at + DAY, timeZone);
    const hits = [...new Set([before, after])].map((o) => at - o).filter((i) => wall(i, timeZone) === at);
    if (hits.length) return Math.min(...hits);
    let low = at - DAY;
    let high = at + DAY;
    while (high - low > 60000) {
        const mid = Math.floor((low + high) / 2 / 60000) * 60000;
        if (offset(mid, timeZone) === before) low = mid;
        else high = mid;
    }
    return high;
}

/** The next times a schedule runs after `from`, in a time zone (the browser's by default). */
export function nextRuns(s: CronSchedule, count: number, from = new Date(), timeZone?: string): Date[] {
    const zone = timeZone || new Intl.DateTimeFormat().resolvedOptions().timeZone;
    const start = wall(from.getTime(), zone);
    const first = Math.floor(start / DAY) * DAY;
    const runs: number[] = [];
    for (let day = 0; day < 366 * 8 && runs.length < count; day++) {
        const date = new Date(first + day * DAY);
        const month = date.getUTCMonth() + 1;
        const d = date.getUTCDate();
        if (!s.months.includes(month)) continue;
        const dayOk = s.days.includes(d);
        const weekdayOk = s.weekdays.includes(date.getUTCDay());
        if (!(s.either ? dayOk || weekdayOk : dayOk && weekdayOk)) continue;
        for (const h of s.hours)
            for (const m of s.minutes)
                for (const sec of s.seconds) {
                    const at = first + day * DAY + h * 3600000 + m * 60000 + sec * 1000;
                    if (at <= start) continue;
                    const when = instant(at, zone);
                    if (when > from.getTime() && when !== runs.at(-1) && runs.length < count) runs.push(when);
                }
    }
    return runs.map((ms) => new Date(ms));
}
