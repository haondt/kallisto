import { afterEach, expect, test } from "bun:test";
import { defineIcons } from "../../src/components/icon/api.ts";
import "../../src/components/icon/icon.ts";
import type { KIcon } from "../../src/components/icon/icon.ts";
import { configure, resetConfiguration } from "../../src/core/config/configuration.ts";

// happy-dom starts at about:blank, which cannot resolve a relative icon base.
(window as unknown as { happyDOM: { setURL(url: string): void } }).happyDOM.setURL("http://localhost/");

const realFetch = globalThis.fetch;
afterEach(() => {
    globalThis.fetch = realFetch;
    document.head.innerHTML = "";
    resetConfiguration();
});

async function make(attrs: Record<string, string> = {}) {
    const el = document.createElement("k-icon") as KIcon;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    document.body.append(el);
    await el.updateComplete;
    return el;
}

function svgOf(el: KIcon) {
    return el.shadowRoot!.querySelector("svg");
}

test("renders a built-in icon without fetching", async () => {
    globalThis.fetch = (() => {
        throw new Error("fetched");
    }) as unknown as typeof fetch;
    const el = await make({ name: "loader-circle" });

    expect(svgOf(el)).not.toBeNull();
    expect(el.shadowRoot!.innerHTML).not.toContain("@license");
});

test("is hidden from assistive technology", async () => {
    const el = await make({ name: "loader-circle" });

    expect(el.shadowRoot!.querySelector("span")!.getAttribute("aria-hidden")).toBe("true");
});

test("fetches other icons from the meta base once and caches them", async () => {
    document.head.innerHTML = '<meta name="kallisto-config" data-k-icon="base=/icons">';
    const urls: string[] = [];
    globalThis.fetch = (async (url: string) => {
        urls.push(url);
        return new Response('<!-- x --><svg viewBox="0 0 24 24"><path d="M1 1"/></svg>');
    }) as unknown as typeof fetch;
    const a = await make({ name: "fetched-once" });
    const b = await make({ name: "fetched-once" });
    await new Promise((r) => setTimeout(r, 0));
    await Promise.all([a.updateComplete, b.updateComplete]);

    expect(urls).toHaveLength(1);
    expect(urls[0]).toMatch(/\/icons\/fetched-once\.svg$/);
    expect(svgOf(a)).not.toBeNull();
    expect(svgOf(b)).not.toBeNull();
});

test("configure overrides the meta base", async () => {
    document.head.innerHTML = '<meta name="kallisto-config" data-k-icon="base=/meta/">';
    configure({ icon: { base: "https://cdn.example/icons/" } });
    const urls: string[] = [];
    globalThis.fetch = (async (url: string) => {
        urls.push(url);
        return new Response("<svg></svg>");
    }) as unknown as typeof fetch;
    await make({ name: "configured" });

    expect(urls).toEqual(["https://cdn.example/icons/configured.svg"]);
});

test("fetches a prefixed name from the named base, and an unprefixed one from the base", async () => {
    document.head.innerHTML =
        '<meta name="kallisto-config" data-k-icon="base=/icons/ namedbases:simple=https://cdn.example/simple/">';
    const urls: string[] = [];
    globalThis.fetch = (async (url: string) => {
        urls.push(url);
        return new Response('<svg viewBox="0 0 24 24"><path d="M1 1"/></svg>');
    }) as unknown as typeof fetch;
    const prefixed = await make({ name: "simple:github" });
    const plain = await make({ name: "github" });
    await new Promise((r) => setTimeout(r, 0));

    expect(urls).toEqual(["https://cdn.example/simple/github.svg", "http://localhost/icons/github.svg"]);
    expect(svgOf(prefixed)).not.toBeNull();
    expect(svgOf(plain)).not.toBeNull();
});

test("configure supplies the named bases", async () => {
    configure({ icon: { namedBases: { simple: "https://cdn.example/simple/" } } });
    const urls: string[] = [];
    globalThis.fetch = (async (url: string) => {
        urls.push(url);
        return new Response("<svg></svg>");
    }) as unknown as typeof fetch;
    await make({ name: "simple:docker" });

    expect(urls).toEqual(["https://cdn.example/simple/docker.svg"]);
});

test("renders nothing for a prefix with no named base", async () => {
    configure({ icon: { base: "/icons/" } });
    let fetched = false;
    globalThis.fetch = (async () => {
        fetched = true;
        return new Response("<svg></svg>");
    }) as unknown as typeof fetch;
    const el = await make({ name: "unknown:github" });
    await new Promise((r) => setTimeout(r, 0));

    expect(fetched).toBe(false);
    expect(svgOf(el)).toBeNull();
});

test("renders nothing for a failed fetch, invalid name or non-svg response", async () => {
    configure({ icon: { base: "/icons/" } });
    globalThis.fetch = (async (url: string) =>
        url.includes("html")
            ? new Response("<div></div>")
            : new Response("no", { status: 404 })) as unknown as typeof fetch;
    const missing = await make({ name: "missing" });
    const html = await make({ name: "html" });
    const invalid = await make({ name: "../etc/passwd" });
    await new Promise((r) => setTimeout(r, 0));

    for (const el of [missing, html, invalid]) expect(svgOf(el)).toBeNull();
});

test("size defaults to m and reflects", async () => {
    const el = await make({ name: "loader-circle" });

    expect(el.getAttribute("size")).toBe("m");
});

test("defineIcons registers icons that render without fetching", async () => {
    const urls: string[] = [];
    globalThis.fetch = (async (url: string) => {
        urls.push(url);
        return new Response("no", { status: 404 });
    }) as unknown as typeof fetch;
    configure({ icon: { base: "/icons/" } });
    defineIcons({
        logo: '<!-- c --><svg viewBox="0 0 1 1"><path d="M0 0"/></svg>',
        "Bad Name": "<svg></svg>",
        nosvg: "<div></div>",
    });
    const el = await make({ name: "logo" });
    const bad = await make({ name: "nosvg" });

    expect(svgOf(el)).not.toBeNull();
    await new Promise((r) => setTimeout(r, 0));

    expect(svgOf(bad)).toBeNull();
    expect(urls).toEqual(["http://localhost/icons/nosvg.svg"]);
});
