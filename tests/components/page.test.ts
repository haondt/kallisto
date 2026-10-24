import { test, expect } from "bun:test";
import "../../src/components/page/page.ts";
import type { KPage } from "../../src/components/page/page.ts";

test("exposes header, sidebar and body slots", async () => {
  const el = document.createElement("k-page") as KPage;
  document.body.append(el);
  await el.updateComplete;

  const root = el.shadowRoot!;
  expect(root.querySelector('slot[name="header"]')).not.toBeNull();
  expect(root.querySelector('slot[name="sidebar"]')).not.toBeNull();
  expect(root.querySelector("main > slot:not([name])")).not.toBeNull();
});
