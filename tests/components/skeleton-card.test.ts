import { expect, test } from "bun:test";
import "../../src/components/skeleton-card/skeleton-card.ts";

test("a skeleton card is a card-shaped frame around its content", async () => {
    const el = document.createElement("k-skeleton-card");
    document.body.append(el);
    await el.updateComplete;
    const frame = el.shadowRoot!.querySelector("k-lite-frame")!;

    expect(frame.getAttribute("spacing")).toBe("card");
    expect(frame.getAttribute("radius")).toBe("card");
    expect(frame.querySelector("slot")).not.toBeNull();
});
