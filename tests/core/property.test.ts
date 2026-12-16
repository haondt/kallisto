import { expect, test } from "bun:test";
import { KallistoElement } from "../../src/core/base/element.ts";
import { getDeclaredDefault, property } from "../../src/core/base/property.ts";

class Probe extends KallistoElement {
    @property({ reflect: true }) accessor placement = "bottom";
    @property({ reflect: true }) accessor align = "start";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor justify = "start";
    @property({ reflect: true, attribute: "justify:x", emptyMeansOmitted: true }) accessor justifyX: string | null =
        null;
    @property() accessor first = "a";
    @property() accessor second = "b";
    @property({ type: Boolean, reflect: true }) accessor flag = false;
    @property({ reflect: true }) accessor nothing: string | null = null;
}
customElements.define("k-property-probe", Probe);

class Sub extends Probe {
    @property({ reflect: true }) override accessor placement = "top";
}
customElements.define("k-property-sub", Sub);

class Ignoring extends Probe {
    ignoreAttributes = false;
    override attributeChangedCallback(name: string, old: string | null, value: string | null) {
        if (this.ignoreAttributes) return;
        super.attributeChangedCallback(name, old, value);
    }
}
customElements.define("k-property-ignoring", Ignoring);

test("removing an attribute puts its property back at the value its field was given", () => {
    const probe = new Probe();
    probe.setAttribute("placement", "top");
    expect(probe.placement).toBe("top");

    probe.removeAttribute("placement");

    expect(probe.placement).toBe("bottom");
});

test("a value a script set before the first attribute change isn't taken for the default", () => {
    const probe = new Probe();
    probe.placement = "end";
    probe.setAttribute("align", "center");

    probe.setAttribute("placement", "top");
    probe.removeAttribute("placement");

    expect(probe.placement).toBe("bottom");
});

test("properties declared with no options each keep their own default", () => {
    const probe = new Probe();
    probe.setAttribute("first", "x");
    probe.setAttribute("second", "y");

    probe.removeAttribute("first");
    probe.removeAttribute("second");

    expect([probe.first, probe.second]).toEqual(["a", "b"]);
});

test("a subclass that redeclares a property has its own default, and the class it extends keeps its own", () => {
    const sub = new Sub();
    sub.setAttribute("placement", "end");
    sub.removeAttribute("placement");
    const probe = new Probe();
    probe.setAttribute("placement", "end");
    probe.removeAttribute("placement");

    expect([sub.placement, probe.placement]).toEqual(["top", "bottom"]);
});

test("a boolean property and a property whose default is null are left to Lit", () => {
    const probe = new Probe();
    probe.setAttribute("flag", "");
    probe.setAttribute("nothing", "x");

    probe.removeAttribute("flag");
    probe.removeAttribute("nothing");

    expect([probe.flag, probe.nothing]).toEqual([false, null]);
});

test("a subclass that skips attribute changes before calling super doesn't delay or change what is recorded", () => {
    const ignoring = new Ignoring();
    ignoring.placement = "end";
    ignoring.ignoreAttributes = true;
    ignoring.setAttribute("align", "center");
    ignoring.ignoreAttributes = false;

    ignoring.setAttribute("placement", "top");
    ignoring.removeAttribute("placement");

    expect(ignoring.placement).toBe("bottom");
});

test("the default is recorded once, from the first element, and a later one can't change it", () => {
    const first = new Probe();
    first.placement = "end";
    const second = new Probe();
    second.placement = "start";
    second.setAttribute("placement", "top");
    second.removeAttribute("placement");

    expect(second.placement).toBe("bottom");
    const options = (Probe as typeof KallistoElement).elementProperties.get("placement")!;
    expect(getDeclaredDefault(options)).toBe("bottom");
});

test("no component declares a property with Lit's own decorator, which records no default", async () => {
    const offenders: string[] = [];
    for await (const path of new Bun.Glob("src/**/*.ts").scan(".")) {
        if (path === "src/core/base/property.ts") continue;
        const source = await Bun.file(path).text();
        const litImports = [...source.matchAll(/import \{([^}]*)\} from "lit\/decorators\.js"/g)];
        if (litImports.some(([, names]) => /\bproperty\b/.test(names ?? ""))) offenders.push(path);
    }
    expect(offenders).toEqual([]);
});

test("an attribute given with no value returns its property to the default when emptyMeansOmitted", async () => {
    const probe = new Probe();
    document.body.append(probe);
    probe.setAttribute("justify", "end");
    await probe.updateComplete;

    probe.setAttribute("justify", "");
    await probe.updateComplete;

    expect(probe.justify).toBe("start");
    expect(probe.getAttribute("justify")).toBe("start");
    probe.remove();
});

test("an empty attribute is a value for a property without emptyMeansOmitted", () => {
    const probe = new Probe();

    probe.setAttribute("first", "");

    expect(probe.first).toBe("");
});

test("an empty attribute puts a property declared with no default back to null", async () => {
    const probe = new Probe();
    document.body.append(probe);
    probe.setAttribute("justify:x", "end");
    await probe.updateComplete;

    probe.setAttribute("justify:x", "");
    await probe.updateComplete;

    expect(probe.justifyX).toBeNull();
    probe.remove();
});
