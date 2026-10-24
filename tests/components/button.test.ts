import { test, expect } from "bun:test";
import "../../src/components/button/button.ts";
import type { KButton } from "../../src/components/button/button.ts";

test("renders slotted content and reflects variant", async () => {
  const el = document.createElement("k-button") as KButton;
  el.variant = "primary";
  el.textContent = "Save";
  document.body.append(el);
  await el.updateComplete;

  expect(el.getAttribute("variant")).toBe("primary");
  expect(el.shadowRoot?.querySelector("button")).not.toBeNull();
});

test("disabled disables the inner button", async () => {
  const el = document.createElement("k-button") as KButton;
  el.disabled = true;
  document.body.append(el);
  await el.updateComplete;

  expect(el.shadowRoot?.querySelector("button")?.disabled).toBe(true);
});
