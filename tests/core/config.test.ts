import { afterEach, expect, spyOn, test } from "bun:test";
import { configure, getConfig, resetConfiguration } from "../../src/core/config/configuration.ts";
import { ProgressiveSettings, UNREADY_STYLE_TOKEN } from "../../src/core/config/progressive-settings.ts";

afterEach(() => {
    document.head.innerHTML = "";
    resetConfiguration();
});

function setTag(progressive: string) {
    document.head.innerHTML = `<meta name="kallisto-config" data-k-progressive="${progressive}">`;
}

const DEFAULT_PROGRESSIVE = {
    minBlockLimit: "16ms",
    maxBlockLimit: "100ms",
    minBlockLimitMs: 16,
    maxBlockLimitMs: 100,
    unreadyStyle: "content-visibility",
    during: "always",
    order: "document",
};

test("the stylesheet's token is the lowercase name of a field", () => {
    expect(Object.keys(new ProgressiveSettings()).map((field) => field.toLowerCase())).toContain(UNREADY_STYLE_TOKEN);
});

test("progressive rendering is off without the attribute", () => {
    expect(getConfig().progressive).toBeNull();
    resetConfiguration();
    document.head.innerHTML = '<meta name="kallisto-config">';
    expect(getConfig().progressive).toBeNull();
});

test("a bare attribute turns it on with the defaults", () => {
    setTag("");
    expect(getConfig().progressive).toMatchObject(DEFAULT_PROGRESSIVE);
});

test("reads the block limits as timespans", () => {
    setTag("minblocklimit=8ms during=load");
    expect(getConfig().progressive).toMatchObject({
        ...DEFAULT_PROGRESSIVE,
        minBlockLimit: "8ms",
        minBlockLimitMs: 8,
        during: "load",
    });
    resetConfiguration();
    setTag("minblocklimit=32 maxblocklimit=0.5s order=breadth");
    expect(getConfig().progressive).toMatchObject({ minBlockLimitMs: 32, maxBlockLimitMs: 500, order: "breadth" });
});

test("warns about values it can't use, and keeps the defaults", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    setTag("minblocklimt=8ms minblocklimit=2min during=sometimes unreadystyle=none order=random");
    expect(getConfig().progressive).toMatchObject(DEFAULT_PROGRESSIVE);
    expect(warn).toHaveBeenCalledTimes(5);
    warn.mockRestore();
});

test("reads the icon base from the tag", () => {
    expect(getConfig().icon).toBeNull();
    resetConfiguration();
    document.head.innerHTML = '<meta name="kallisto-config" data-k-icon="base=https://example.com/icons/">';
    expect(getConfig().icon).toMatchObject({ base: "https://example.com/icons/" });
});

test("configure replaces the tag for every group", () => {
    document.head.innerHTML =
        '<meta name="kallisto-config" data-k-progressive="order=breadth" data-k-icon="base=/from-tag/">';
    configure({ progressive: { minBlockLimit: "8ms", maxBlockLimit: "50ms", unreadyStyle: "visibility" } });

    expect(getConfig().progressive).toMatchObject({
        ...DEFAULT_PROGRESSIVE,
        minBlockLimit: "8ms",
        maxBlockLimit: "50ms",
        minBlockLimitMs: 8,
        maxBlockLimitMs: 50,
        unreadyStyle: "visibility",
    });
    expect(getConfig().icon).toBeNull();
});

test("a second configure call replaces the first", () => {
    configure({ progressive: { order: "breadth" }, icon: { base: "/first/" } });
    configure({ icon: { base: "/second/" } });

    expect(getConfig().progressive).toBeNull();
    expect(getConfig().icon).toMatchObject({ base: "/second/" });
});

test("configure with nothing turns every group off", () => {
    document.head.innerHTML = '<meta name="kallisto-config" data-k-progressive data-k-icon="base=/from-tag/">';
    configure();

    expect(getConfig().progressive).toBeNull();
    expect(getConfig().icon).toBeNull();
});

test("configure with empty progressive options turns it on with the defaults", () => {
    configure({ progressive: {} });

    expect(getConfig().progressive).toMatchObject(DEFAULT_PROGRESSIVE);
});

test("configure checks the values it is given", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    configure({ progressive: { minBlockLimit: "soon" } });

    expect(getConfig().progressive).toMatchObject(DEFAULT_PROGRESSIVE);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});

test("configure marks the page for the stylesheet", () => {
    function attribute() {
        return document.documentElement.getAttribute("data-kallisto-progressive");
    }

    configure({ progressive: { unreadyStyle: "visibility" } });
    expect(attribute()).toBe("visibility");
    configure({ progressive: {} });
    expect(attribute()).toBe("content-visibility");
    configure({ icon: { base: "/icons/" } });
    expect(attribute()).toBe("off");
    resetConfiguration();
    expect(attribute()).toBeNull();
});

test("the tag is read once", () => {
    setTag("order=breadth");
    expect(getConfig().progressive?.order).toBe("breadth");
    setTag("order=document");
    expect(getConfig().progressive?.order).toBe("breadth");
});

test("warns when configure runs after the configuration was read", () => {
    const warn = spyOn(console, "warn").mockImplementation(() => {});
    getConfig();
    configure({ progressive: {} });

    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
});
