import { expect, test } from "bun:test";
import { nextRuns, normalizeCron, parseCron } from "../../src/core/cron.ts";
import { msg, t } from "../../src/core/i18n/index.ts";

function schedule(text: string, seconds = false) {
    const result = parseCron(text, { seconds });
    if (!("schedule" in result)) throw new Error(t(result.error));
    return result.schedule;
}
function error(text: string, seconds = false) {
    const result = parseCron(text, { seconds });
    return "error" in result ? t(result.error) : null;
}
function describe(text: string, seconds = false) {
    return t(msg("describeCron", { schedule: schedule(text, seconds) }));
}
function runs(text: string, from: string, count: number, timeZone = "UTC", seconds = false) {
    return nextRuns(schedule(text, seconds), count, new Date(from), timeZone).map((d) => d.toISOString());
}

test("reads each field as the values it runs at", () => {
    const s = schedule("*/15 9-17 1,15 JAN-MAR MON-FRI");
    expect(s.minutes).toEqual([0, 15, 30, 45]);
    expect(s.hours).toEqual([9, 10, 11, 12, 13, 14, 15, 16, 17]);
    expect(s.days).toEqual([1, 15]);
    expect(s.months).toEqual([1, 2, 3]);
    expect(s.weekdays).toEqual([1, 2, 3, 4, 5]);
    expect(s.seconds).toEqual([0]);
});

test("steps, lists, ranges and names", () => {
    expect(schedule("1-10/3 * * * *").minutes).toEqual([1, 4, 7, 10]);
    expect(schedule("10/20 * * * *").minutes).toEqual([10, 30, 50]);
    expect(schedule("5,1,3,1 * * * *").minutes).toEqual([1, 3, 5]);
    expect(schedule("0 0 * * mon,wed").weekdays).toEqual([1, 3]);
    expect(schedule("0 0 * dec *").months).toEqual([12]);
});

test("7 is Sunday, like 0", () => {
    expect(schedule("0 0 * * 7").weekdays).toEqual([0]);
    expect(schedule("0 0 * * 5-7").weekdays).toEqual([0, 5, 6]);
    expect(schedule("0 0 * * *").weekdays).toEqual([0, 1, 2, 3, 4, 5, 6]);
});

test("aliases", () => {
    expect(schedule("@daily").text).toBe("0 0 * * *");
    expect(schedule("@hourly").text).toBe("0 * * * *");
    expect(schedule("@WEEKLY").weekdays).toEqual([0]);
    expect(schedule("@monthly").days).toEqual([1]);
    expect(schedule("@yearly").months).toEqual([1]);
    expect(schedule("@hourly", true).text).toBe("0 0 * * * *");
});

test("a seconds field comes first when asked for", () => {
    const s = schedule("*/20 30 * * * *", true);
    expect(s.seconds).toEqual([0, 20, 40]);
    expect(s.minutes).toEqual([30]);
});

test("says what is wrong with an expression", () => {
    expect(error("60 * * * *")).toBe("Minute must be 0-59");
    expect(error("* 24 * * *")).toBe("Hour must be 0-23");
    expect(error("* * 0 * *")).toBe("Day must be 1-31");
    expect(error("* * * 13 *")).toBe("Month must be 1-12 or JAN-DEC");
    expect(error("* * * * 8")).toBe("Weekday must be 0-7 or SUN-SAT");
    expect(error("* * * * FOO")).toBe("Weekday must be 0-7 or SUN-SAT");
    expect(error("a * * * *")).toBe("Minute must be 0-59");
    expect(error("5-1 * * * *")).toBe("Minute range 5-1 runs backwards");
    expect(error("*/0 * * * *")).toBe("Minute step must be 1 or more");
    expect(error("1,,2 * * * *")).toBe("Minute has an empty part");
    expect(error("1-2-3 * * * *")).toBe("Minute has a bad range, 1-2-3");
    expect(error("* * * *")).toBe("Expected 5 fields: minute hour day month weekday");
    expect(error("* * * * * *")).toBe("Expected 5 fields: minute hour day month weekday");
    expect(error("* * * * *", true)).toBe("Expected 6 fields: second minute hour day month weekday");
    expect(error("")).toBe("Expected 5 fields: minute hour day month weekday");
});

test("a date that never happens is an error, and a leap day is not", () => {
    expect(error("0 0 31 2 *")).toBe("That date never happens");
    expect(error("0 0 30 2 *")).toBe("That date never happens");
    expect(error("0 0 31 4,6,9,11 *")).toBe("That date never happens");
    expect(error("0 0 29 2 *")).toBeNull();
    expect(error("0 0 31 2 MON")).toBeNull();
});

test("a day and a weekday that are both given mean either", () => {
    expect(schedule("0 0 1 * MON").either).toBe(true);
    expect(schedule("0 0 * * MON").either).toBe(false);
    expect(schedule("0 0 1 * *").either).toBe(false);
    expect(schedule("0 0 */2 * MON").either).toBe(false);
});

test("normalizing", () => {
    expect(normalizeCron("  0   2 * * mon-fri ")).toBe("0 2 * * MON-FRI");
    expect(normalizeCron("@daily")).toBe("0 0 * * *");
    expect(normalizeCron("nonsense")).toBeNull();
    expect(normalizeCron("0 0 * * *", { seconds: true })).toBeNull();
});

test("describing common schedules", () => {
    expect(describe("* * * * *")).toBe("Every minute");
    expect(describe("*/15 * * * *")).toBe("Every 15 minutes");
    expect(describe("0 * * * *")).toBe("Every hour");
    expect(describe("30 * * * *")).toBe("At minute 30 past every hour");
    expect(describe("0 2 * * *")).toBe("At 02:00, every day");
    expect(describe("@daily")).toBe("At 00:00, every day");
    expect(describe("30 2 * * MON-FRI")).toBe("At 02:30, Monday through Friday");
    expect(describe("0 9,17 * * *")).toBe("At 09:00 and 17:00, every day");
    expect(describe("0 0 1 * *")).toBe("At 00:00, on day 1 of the month");
    expect(describe("0 0 * * 0,6")).toBe("At 00:00, on weekends");
    expect(describe("0 0 1 1 *")).toBe("At 00:00, on day 1 of the month, in January");
    expect(describe("0 0 * * MON,WED,FRI")).toBe("At 00:00, on Monday, Wednesday and Friday");
    expect(describe("0 0 * 6-8 *")).toBe("At 00:00, every day, in June through August");
});

test("describing hours, steps and both a day and a weekday", () => {
    expect(describe("0 9-17 * * *")).toBe("Every hour from 09:00 through 17:00");
    expect(describe("*/5 9-17 * * 1-5")).toBe("Every 5 minutes, between 09:00 and 17:59, Monday through Friday");
    expect(describe("0 */2 * * *")).toBe("Every 2 hours");
    expect(describe("15 */6 * * *")).toBe("At minute 15 past every 6 hours");
    expect(describe("0 0 */2 * *")).toBe("At 00:00, every 2 days");
    expect(describe("0 0 1 * MON")).toBe("At 00:00, on day 1 of the month or on Monday");
    expect(describe("0 0 1-7 * *")).toBe("At 00:00, on days 1 through 7 of the month");
    expect(describe("5,35 * * * *")).toBe("At minutes 5 and 35 past every hour");
});

test("describing seconds", () => {
    expect(describe("*/10 * * * * *", true)).toBe("Every 10 seconds");
    expect(describe("* * * * * *", true)).toBe("Every second");
    expect(describe("30 * * * * *", true)).toBe("At second 30 of every minute");
    expect(describe("0 30 2 * * *", true)).toBe("At 02:30, every day");
});

test("next runs, in order, after the time given", () => {
    expect(runs("*/15 * * * *", "2026-01-01T00:00:00Z", 3)).toEqual([
        "2026-01-01T00:15:00.000Z",
        "2026-01-01T00:30:00.000Z",
        "2026-01-01T00:45:00.000Z",
    ]);
    expect(runs("*/15 * * * *", "2026-01-01T00:15:00Z", 1)).toEqual(["2026-01-01T00:30:00.000Z"]);
    expect(runs("0 0 * * *", "2026-01-01T00:00:01Z", 1)).toEqual(["2026-01-02T00:00:00.000Z"]);
    expect(runs("*/15 * * * *", "2026-01-01T00:00:00Z", 0)).toEqual([]);
});

test("next runs use the weekday, the month and the day", () => {
    expect(runs("0 0 * * 0", "2026-01-07T12:00:00Z", 2)).toEqual([
        "2026-01-11T00:00:00.000Z",
        "2026-01-18T00:00:00.000Z",
    ]);
    expect(runs("0 0 29 2 *", "2026-01-01T00:00:00Z", 1)).toEqual(["2028-02-29T00:00:00.000Z"]);
    expect(runs("0 12 1 JAN,JUL *", "2026-02-01T00:00:00Z", 2)).toEqual([
        "2026-07-01T12:00:00.000Z",
        "2027-01-01T12:00:00.000Z",
    ]);
});

test("a day and a weekday that are both given run on either", () => {
    expect(runs("0 0 13 * FRI", "2026-02-01T00:00:00Z", 4)).toEqual([
        "2026-02-06T00:00:00.000Z",
        "2026-02-13T00:00:00.000Z",
        "2026-02-20T00:00:00.000Z",
        "2026-02-27T00:00:00.000Z",
    ]);
});

test("next runs with seconds", () => {
    expect(runs("*/30 * * * * *", "2026-01-01T00:00:10Z", 3, "UTC", true)).toEqual([
        "2026-01-01T00:00:30.000Z",
        "2026-01-01T00:01:00.000Z",
        "2026-01-01T00:01:30.000Z",
    ]);
});

test("a time zone moves the wall clock", () => {
    expect(runs("0 9 * * *", "2026-01-01T00:00:00Z", 2, "Asia/Tokyo")).toEqual([
        "2026-01-02T00:00:00.000Z",
        "2026-01-03T00:00:00.000Z",
    ]);
    expect(runs("0 9 * * *", "2026-06-01T00:00:00Z", 1, "America/New_York")).toEqual(["2026-06-01T13:00:00.000Z"]);
    expect(runs("0 9 * * *", "2026-01-01T00:00:00Z", 1, "America/New_York")).toEqual(["2026-01-01T14:00:00.000Z"]);
});

test("a time the clock skips runs once, when the clock jumps", () => {
    expect(runs("30 2 * * *", "2026-03-07T12:00:00Z", 3, "America/New_York")).toEqual([
        "2026-03-08T07:00:00.000Z",
        "2026-03-09T06:30:00.000Z",
        "2026-03-10T06:30:00.000Z",
    ]);
    expect(runs("*/20 2 * * *", "2026-03-08T00:00:00Z", 3, "America/New_York")).toEqual([
        "2026-03-08T07:00:00.000Z",
        "2026-03-09T06:00:00.000Z",
        "2026-03-09T06:20:00.000Z",
    ]);
    expect(runs("30 1 * * *", "2026-03-28T12:00:00Z", 2, "Europe/London")).toEqual([
        "2026-03-29T01:00:00.000Z",
        "2026-03-30T00:30:00.000Z",
    ]);
});

test("a time the clock repeats runs once, the first time", () => {
    expect(runs("30 1 * * *", "2026-10-31T12:00:00Z", 3, "America/New_York")).toEqual([
        "2026-11-01T05:30:00.000Z",
        "2026-11-02T06:30:00.000Z",
        "2026-11-03T06:30:00.000Z",
    ]);
});

test("next runs default to the browser's zone", () => {
    expect(nextRuns(schedule("* * * * *"), 2, new Date("2026-01-01T00:00:00Z"))).toHaveLength(2);
});
