import { test, expect, beforeEach } from "bun:test";
import "../../src/components/sidebar/sidebar.ts";
import type { KSidebar } from "../../src/components/sidebar/sidebar.ts";
import type { KSidebarItem } from "../../src/components/sidebar-item/sidebar-item.ts";

beforeEach(() => {
  document.body.innerHTML = "";
});

async function mount(count = 2) {
  const sidebar = document.createElement("k-sidebar") as KSidebar;
  for (let i = 0; i < count; i++) {
    const item = document.createElement("k-sidebar-item") as KSidebarItem;
    item.href = `#/${i}`;
    sidebar.append(item);
  }
  document.body.append(sidebar);
  const items = [...sidebar.querySelectorAll("k-sidebar-item")] as KSidebarItem[];
  await Promise.all([sidebar.updateComplete, ...items.map((i) => i.updateComplete)]);
  return { sidebar, items };
}

function click(item: KSidebarItem, init: MouseEventInit = {}) {
  const event = new MouseEvent("click", { bubbles: true, composed: true, cancelable: true, ...init });
  item.shadowRoot?.querySelector("a")?.dispatchEvent(event);
  return event;
}

test("renders a nav with a default slot", async () => {
  const { sidebar } = await mount(0);
  expect(sidebar.shadowRoot?.querySelector("nav slot")).not.toBeNull();
});

test("choosing an item makes only it active", async () => {
  const { items } = await mount(3);
  items[0]!.active = true;

  click(items[2]!);

  expect(items.map((i) => i.active)).toEqual([false, false, true]);
});

test("k:select is cancelable and carries the item", async () => {
  const { sidebar, items } = await mount();
  let event: CustomEvent<{ item: KSidebarItem }> | undefined;
  sidebar.addEventListener("k:select", (e) => (event = e), { once: true });

  click(items[1]!);

  expect(event?.detail.item).toBe(items[1]!);
  expect(event?.cancelable).toBe(true);
  expect(event?.bubbles && event.composed).toBe(true);
});

test("cancelling k:select leaves active alone", async () => {
  const { sidebar, items } = await mount();
  items[0]!.active = true;
  sidebar.addEventListener("k:select", (e) => e.preventDefault());

  click(items[1]!);

  expect(items.map((i) => i.active)).toEqual([true, false]);
});

test("a listener above the sidebar can cancel too", async () => {
  const { items } = await mount();
  document.body.addEventListener("k:select", (e) => e.preventDefault(), { once: true });

  click(items[1]!);

  expect(items.map((i) => i.active)).toEqual([false, false]);
});

test("modified clicks don't change the selection", async () => {
  const { items } = await mount();

  click(items[1]!, { ctrlKey: true });
  click(items[1]!, { button: 1 });

  expect(items.map((i) => i.active)).toEqual([false, false]);
});

test("cancelling the click doesn't stop selection", async () => {
  const { items } = await mount();
  items[1]!.addEventListener("click", (e) => e.preventDefault());

  click(items[1]!);

  expect(items.map((i) => i.active)).toEqual([false, true]);
});
