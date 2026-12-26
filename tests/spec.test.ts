import { expect, test } from "bun:test";
import "../src/index.ts";
import { KallistoElement } from "../src/core/base/element.ts";
import { COMPONENT_SPECS } from "../src/spec.ts";

const BASE_ATTRIBUTES: readonly string[] = (KallistoElement as unknown as { observedAttributes: string[] })
    .observedAttributes;

for (const spec of Object.values(COMPONENT_SPECS).filter((candidate) => customElements.get(candidate.tag))) {
    test(`${spec.tag} spec defaults match the element`, () => {
        const element = document.createElement(spec.tag);
        for (const [name, attribute] of Object.entries(spec.attributes)) {
            if (attribute.kind !== "enumeration") continue;
            expect((element as unknown as Record<string, unknown>)[name]).toBe(attribute.omitted ?? null);
        }
    });

    test(`${spec.tag} spec lists every attribute the element observes`, () => {
        const observed = (customElements.get(spec.tag) as unknown as { observedAttributes: string[] })
            .observedAttributes;
        const missing = observed.filter((name) => !BASE_ATTRIBUTES.includes(name) && !(name in spec.attributes));
        expect(missing).toEqual([]);
    });
}
