import type { CronSchedule } from "../../../cron.ts";
import { getStepOf, isConsecutive } from "../../../math.ts";
import { matchesEveryValue } from "../../cron-fields.ts";
import { type CompleteTranslation, plural, registerTranslation } from "../../index.ts";

function two(n: number) {
    return String(n).padStart(2, "0");
}
function list(items: string[]) {
    return items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} et ${items.at(-1)}`;
}
function sentence(text: string) {
    return text.charAt(0).toUpperCase() + text.slice(1);
}
function recurring(text: string) {
    return /chaque|toutes les|tous les/.test(text);
}

// A schedule in French. 2023-01-01 was a Sunday, so a weekday is a day of that January.
function weekdayName(locale: string, day: number) {
    return new Intl.DateTimeFormat(locale, { weekday: "long", timeZone: "UTC" }).format(
        new Date(Date.UTC(2023, 0, 1 + day)),
    );
}
function monthName(locale: string, month: number) {
    return new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" }).format(
        new Date(Date.UTC(2023, month - 1, 1)),
    );
}

// Splits sorted values into runs of three or more in a row and the values left over.
function runs(values: number[]) {
    const ranges: [number, number][] = [];
    const singles: number[] = [];
    for (let i = 0; i < values.length; ) {
        let j = i;
        while (values[j + 1] === values[j]! + 1) j++;
        if (j - i >= 2) ranges.push([values[i]!, values[j]!]);
        else singles.push(...values.slice(i, j + 1));
        i = j + 1;
    }
    return { ranges, singles };
}

function atTime(s: CronSchedule) {
    const { minutes: m, hours: h } = s;
    const mAll = matchesEveryValue(m, 0, 59);
    const hAll = matchesEveryValue(h, 0, 23);
    const mStep = getStepOf(m, 0, 59);
    const hStep = getStepOf(h, 0, 23);
    function when(minute: string) {
        return hStep
            ? `${minute} toutes les ${hStep} heures`
            : isConsecutive(h)
              ? `${minute}, entre ${two(h[0]!)}:00 et ${two(h.at(-1)!)}:59`
              : `${minute}, pendant les heures ${list(h.map(String))}`;
    }
    if (mAll && hAll) return "chaque minute";
    if (hAll) {
        if (mStep) return `toutes les ${mStep} minutes`;
        if (m.length === 1) return m[0] === 0 ? "chaque heure" : `à la minute ${m[0]} de chaque heure`;
        return `aux minutes ${list(m.map(String))} de chaque heure`;
    }
    if (m.length === 1 && hStep)
        return m[0] === 0 ? `toutes les ${hStep} heures` : `à la minute ${m[0]} toutes les ${hStep} heures`;
    if (m.length === 1 && isConsecutive(h))
        return `chaque heure de ${two(h[0]!)}:${two(m[0]!)} à ${two(h.at(-1)!)}:${two(m[0]!)}`;
    if (!mAll && !mStep && h.length * m.length <= 6)
        return `à ${list(h.flatMap((hour) => m.map((minute) => `${two(hour)}:${two(minute)}`)))}`;
    if (mAll) return when("chaque minute");
    if (mStep) return when(`toutes les ${mStep} minutes`);
    return when(m.length > 1 ? `aux minutes ${list(m.map(String))}` : `à la minute ${m[0]}`);
}

function inTheDay(s: CronSchedule, locale: string) {
    const dayFull = matchesEveryValue(s.days, 1, 31);
    const weekdayFull = matchesEveryValue(s.weekdays, 0, 6);
    function days() {
        const by = getStepOf(s.days, 1, 31, false);
        if (isConsecutive(s.days)) return `les jours ${s.days[0]} à ${s.days.at(-1)} du mois`;
        if (by) return `tous les ${by} jours`;
        return `${s.days.length > 1 ? "les jours" : "le jour"} ${list(s.days.map(String))} du mois`;
    }
    function weekdays() {
        if (s.weekdays.length === 2 && s.weekdays[0] === 0 && s.weekdays[1] === 6) return "le week-end";
        const { ranges, singles } = runs(s.weekdays);
        return list([
            ...ranges.map(([from, to]) => `du ${weekdayName(locale, from)} au ${weekdayName(locale, to)}`),
            ...singles.map((day) => `le ${weekdayName(locale, day)}`),
        ]);
    }
    if (dayFull && weekdayFull) return "chaque jour";
    if (weekdayFull) return days();
    if (dayFull) return weekdays();
    return s.either ? `${days()} ou ${weekdays()}` : `${days()}, ${weekdays()}`;
}

function inMonths(s: CronSchedule, locale: string) {
    const { ranges, singles } = runs(s.months);
    return list([
        ...(singles.length ? [`en ${list(singles.map((month) => monthName(locale, month)))}`] : []),
        ...ranges.map(([from, to]) => `de ${monthName(locale, from)} à ${monthName(locale, to)}`),
    ]);
}

function describe(s: CronSchedule, locale: string): string {
    let time = atTime(s);
    if (s.seconds.length !== 1 || s.seconds[0] !== 0) {
        const by = getStepOf(s.seconds, 0, 59);
        const seconds = matchesEveryValue(s.seconds, 0, 59)
            ? "chaque seconde"
            : by
              ? `toutes les ${by} secondes`
              : s.seconds.length > 1
                ? `aux secondes ${list(s.seconds.map(String))}`
                : `à la seconde ${s.seconds[0]}`;
        time =
            time === "chaque minute"
                ? recurring(seconds)
                    ? seconds
                    : `${seconds} de chaque minute`
                : `${seconds}, ${time}`;
    }
    const day = inTheDay(s, locale);
    const parts = [time];
    if (day !== "chaque jour" || !recurring(time)) parts.push(day);
    if (!matchesEveryValue(s.months, 1, 12)) parts.push(inMonths(s, locale));
    return sentence(parts.join(", "));
}

function characters(locale: string, n: number) {
    return plural(locale, n, { one: "caractère", other: "caractères" });
}

const fr = {
    valueMissing: "Ce champ est obligatoire.",
    valueMissingCheckbox: "Cette case doit être cochée.",
    valueMissingFile: "Un fichier est requis.",
    valueMissingSelect: "Une option est requise.",
    typeMismatchEmail: "Saisissez une adresse e-mail valide.",
    typeMismatchUrl: "Saisissez une URL valide.",
    patternMismatch: "Le format demandé n'est pas respecté.",
    tooShort: ({ min }, locale) => `Doit contenir au moins ${min} ${characters(locale, min)}.`,
    tooLong: ({ max }, locale) => `Doit contenir au plus ${max} ${characters(locale, max)}.`,
    enterNumber: "Saisissez un nombre",
    enterPercent: "Saisissez un pourcentage",
    enterBytes: "Saisissez une taille (12 Go)",
    enterTimespan: "Saisissez une durée (1h30min)",
    enterMass: "Saisissez une masse (500 g)",
    enterVolume: "Saisissez un volume (250 mL)",
    rangeUnderflow: ({ limit }) => `Doit être supérieur ou égal à ${limit}`,
    rangeOverflow: ({ limit }) => `Doit être inférieur ou égal à ${limit}`,
    fieldSecond: "Seconde",
    fieldMinute: "Minute",
    fieldHour: "Heure",
    fieldDay: "Jour",
    fieldMonth: "Mois",
    fieldWeekday: "Jour de la semaine",
    cronFieldCount: ({ count, seconds }) =>
        `${count} champs attendus : ${seconds ? "seconde " : ""}minute heure jour mois jour-de-la-semaine`,
    cronEmptyPart: ({ field }) => `${field} : une partie est vide`,
    cronBadRange: ({ field, range }) => `${field} : plage incorrecte, ${range}`,
    cronOutOfRange: ({ field, min, max, names }) =>
        `${field} : la valeur doit être comprise entre ${min} et ${max}${names ? ` (ou ${names})` : ""}`,
    cronBackwards: ({ field, range }) => `${field} : la plage ${range} est inversée`,
    cronStep: ({ field }) => `${field} : le pas doit être de 1 ou plus`,
    cronNever: "Cette date n'existe jamais",
    describeCron: ({ schedule }, locale) => describe(schedule, locale),
    nextRuns: "Prochaines exécutions",
    filePlaceholder: "Choisir un fichier…",
    selectPlaceholder: "Sélectionner…",
    selectNoResults: "Aucun résultat",
    selectSearch: "Rechercher",
    selectCount: ({ count }, locale) =>
        `${count} ${plural(locale, count, { one: "sélectionné", other: "sélectionnés" })}`,
    chipRemove: "Retirer",
    spinnerLabel: "Chargement",
    copyButtonLabel: "Copier",
    copyButtonCopied: "Copié",
    cardInfo: "Info",
    cardAttention: "Attention",
    cardSuccess: "Succès",
    cardImportant: "Important",
    cardWarning: "Avertissement",
    cardDanger: "Danger",
    cardSecret: "Secret",
    tocLabel: "Table des matières",
    sectionLink: "Lien vers cette section",
    pageOpenMenu: "Ouvrir le menu",
    pageMenu: "Menu",
    pageExpandSidebar: "Développer la barre latérale",
    pageCollapseSidebar: "Réduire la barre latérale",
    numberFormat: { decimal: "," },
    units: {
        bytes: {
            B: ["o"],
            KB: ["Ko"],
            KiB: ["Kio"],
            MB: ["Mo"],
            MiB: ["Mio"],
            GB: ["Go"],
            GiB: ["Gio"],
            TB: ["To"],
            TiB: ["Tio"],
            PB: ["Po"],
            PiB: ["Pio"],
        },
        "si-bytes": { B: ["o"], kB: ["ko"], MB: ["Mo"], GB: ["Go"], TB: ["To"], PB: ["Po"] },
        timespan: { m: ["min"], d: ["j"], w: ["sem"], y: ["a"] },
    },
} satisfies CompleteTranslation;

registerTranslation("fr", fr);
