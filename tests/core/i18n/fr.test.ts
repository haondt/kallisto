import { afterEach, expect, test } from "bun:test";
import "../../../src/core/i18n/languages/fr/index.ts";
import { parseCron } from "../../../src/core/cron.ts";
import { msg, t } from "../../../src/core/i18n/index.ts";
import { formatQuantity, parseUnit, readQuantity } from "../../../src/core/quantity.ts";

afterEach(() => {
    document.documentElement.removeAttribute("lang");
});

function french() {
    document.documentElement.lang = "fr";
}

function describe(text: string, seconds = false) {
    const result = parseCron(text, { seconds });
    if (!("schedule" in result)) throw new Error(t(result.error));
    return t(msg("describeCron", { schedule: result.schedule }));
}

test("messages are French, with plurals by the language's rules", () => {
    french();

    expect(t(msg("valueMissing"))).toBe("Ce champ est obligatoire.");
    expect(t(msg("tooShort", { min: 1 }))).toBe("Doit contenir au moins 1 caractère.");
    expect(t(msg("tooShort", { min: 3 }))).toBe("Doit contenir au moins 3 caractères.");
    expect(t(msg("cronEmptyPart", { field: msg("fieldMinute") }))).toBe("Minute : une partie est vide");
});

test("the default texts of the components are French", () => {
    french();

    expect(t(msg("filePlaceholder"))).toBe("Choisir un fichier…");
    expect(t(msg("selectNoResults"))).toBe("Aucun résultat");
    expect(t(msg("chipRemove"))).toBe("Retirer");
    expect(t(msg("copyButtonLabel"))).toBe("Copier");
    expect(t(msg("copyButtonCopied"))).toBe("Copié");
    expect(t(msg("tocLabel"))).toBe("Table des matières");
    expect(t(msg("selectCount", { count: 1 }))).toBe("1 sélectionné");
    expect(t(msg("selectCount", { count: 3 }))).toBe("3 sélectionnés");
});

test("a cron schedule is described in French", () => {
    french();

    expect(describe("* * * * *")).toBe("Chaque minute");
    expect(describe("*/15 * * * *")).toBe("Toutes les 15 minutes");
    expect(describe("30 * * * *")).toBe("À la minute 30 de chaque heure");
    expect(describe("0 2 * * *")).toBe("À 02:00, chaque jour");
    expect(describe("30 2 * * MON-FRI")).toBe("À 02:30, du lundi au vendredi");
    expect(describe("0 9,17 * * *")).toBe("À 09:00 et 17:00, chaque jour");
    expect(describe("0 0 * * 0,6")).toBe("À 00:00, le week-end");
    expect(describe("0 0 1 1 *")).toBe("À 00:00, le jour 1 du mois, en janvier");
    expect(describe("0 0 * * MON,WED,FRI")).toBe("À 00:00, le lundi, le mercredi et le vendredi");
    expect(describe("0 0 * 6-8 *")).toBe("À 00:00, chaque jour, de juin à août");
    expect(describe("0 9-17 * * *")).toBe("Chaque heure de 09:00 à 17:00");
    expect(describe("*/5 9-17 * * 1-5")).toBe("Toutes les 5 minutes, entre 09:00 et 17:59, du lundi au vendredi");
    expect(describe("15 */6 * * *")).toBe("À la minute 15 toutes les 6 heures");
    expect(describe("0 0 1 * MON")).toBe("À 00:00, le jour 1 du mois ou le lundi");
    expect(describe("0 0 1-7 * *")).toBe("À 00:00, les jours 1 à 7 du mois");
    expect(describe("5,35 * * * *")).toBe("Aux minutes 5 et 35 de chaque heure");
    expect(describe("*/10 * * * * *", true)).toBe("Toutes les 10 secondes");
    expect(describe("30 * * * * *", true)).toBe("À la seconde 30 de chaque minute");
});

function base(text: string, type: Parameters<typeof readQuantity>[1], options = {}) {
    return readQuantity(text, type, options)?.base;
}
function normal(text: string, type: Parameters<typeof readQuantity>[1], options = {}) {
    const q = readQuantity(text, type, options);
    return q && formatQuantity(q, type, options);
}

test("numbers are read with a decimal comma, and a . is still a decimal point", () => {
    french();

    expect(base("1,5", "number")).toBe(1.5);
    expect(base("1.5", "number")).toBe(1.5);
    expect(base("1 234,5", "number")).toBe(1234.5);
    expect(base("1 234,5", "number")).toBe(1234.5);
    expect(base("1,234", "number")).toBe(1.234);
    expect(normal("1,50", "number")).toBe("1,5");
    expect(normal("1,5e3", "number", { scientific: true })).toBe("1500");
    expect(normal("2500000", "number", { scientific: true })).toBe("2,5e6");
});

test("bytes use French symbols, and the English ones still read", () => {
    french();

    expect(base("12 Go", "bytes")).toBe(12 * 1024 ** 3);
    expect(base("12G", "bytes")).toBe(12 * 1024 ** 3);
    expect(base("12 GB", "bytes")).toBe(12 * 1024 ** 3);
    expect(base("2 Gio", "bytes")).toBe(2 * 1024 ** 3);
    expect(base("3 ko", "si-bytes")).toBe(3000);
    expect(normal("30.3 kb", "bytes")).toBe("30,3 Ko");
    expect(normal("30,3kb", "si-bytes")).toBe("30,3 ko");
    expect(normal("512", "bytes")).toBe("512 o");
});

test("a resolved unit shows in French and takes either spelling", () => {
    french();

    expect(normal("512M", "bytes", { resolvedUnit: parseUnit("bytes", "GB") })).toBe("0,5");
    expect(base("2", "bytes", { resolvedUnit: parseUnit("bytes", "Go") })).toBe(2 * 1024 ** 3);
});

test("a timespan is written and read in French units", () => {
    french();

    expect(base("1j2h3min4s", "timespan")).toBe(86400 + 7200 + 180 + 4);
    expect(base("1d2h3m4s", "timespan")).toBe(86400 + 7200 + 180 + 4);
    expect(base("1,5h", "timespan")).toBe(5400);
    expect(base("2 sem", "timespan")).toBe(2 * 604800);
    expect(normal("90min", "timespan")).toBe("1h 30min");
    expect(normal("2d", "timespan")).toBe("2j");
    expect(normal("1d 12h", "timespan")).toBe("1j 12h");
});

test("a unit with no French name reads and writes as it does in English", () => {
    french();

    expect(normal("2 lbs", "mass")).toBe("2 lb");
    expect(normal("250ml", "volume")).toBe("250 mL");
});
