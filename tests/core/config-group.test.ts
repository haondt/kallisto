import { afterEach, expect, test } from "bun:test";
import { ConfigGroup } from "../../src/core/config/config-group.ts";

const TEST_ATTRIBUTE = "data-k-test";

class TestSettings {
    name: string | undefined = undefined;
    aliases: Record<string, unknown> = { home: "default-home", nested: { deep: "default-deep" } };
}

class TestGroup extends ConfigGroup<TestSettings> {
    protected get attribute() {
        return TEST_ATTRIBUTE;
    }

    protected makeSettings() {
        return new TestSettings();
    }

    protected validateSettings(settings: TestSettings) {
        return settings;
    }
}

afterEach(() => {
    document.head.innerHTML = "";
});

function readTag(tokens: string) {
    document.head.innerHTML = `<meta name="kallisto-config" ${TEST_ATTRIBUTE}="${tokens}">`;
    return new TestGroup().resolve();
}

test("a value is everything after the first equals sign", () => {
    expect(readTag("name=https://example.com/?a=b")?.name).toBe("https://example.com/?a=b");
});

test("nested keys are lowercased, and siblings share their parent", () => {
    expect(readTag("aliases:Work=a aliases:play:Game=b aliases:play:cards=c")?.aliases).toMatchObject({
        work: "a",
        play: { game: "b", cards: "c" },
    });
});

test("nested keys merge into the default instead of replacing it", () => {
    expect(readTag("aliases:work=office aliases:nested:extra=x")?.aliases).toEqual({
        home: "default-home",
        work: "office",
        nested: { deep: "default-deep", extra: "x" },
    });
});

test("a key named __proto__ is data", () => {
    const aliases = readTag("aliases:__proto__=x")?.aliases as object;

    expect(Object.getPrototypeOf(aliases)).toBe(Object.prototype);
    expect(Object.keys(aliases)).toContain("__proto__");
});
