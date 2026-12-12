import { expect, test } from "bun:test";
import { PriorityQueue } from "../../src/core/priority-queue.ts";

function makeQueue() {
    return new PriorityQueue<number>((first, second) => first < second);
}

function drain(queue: PriorityQueue<number>) {
    const items: number[] = [];
    for (let item = queue.pop(); item !== undefined; item = queue.pop()) items.push(item);
    return items;
}

test("pops nothing from an empty queue", () => {
    expect(makeQueue().pop()).toBeUndefined();
});

test("pops items in order, whatever order they were pushed in", () => {
    const queue = makeQueue();
    for (const item of [5, 1, 4, 2, 3, 9, 0, 7, 8, 6]) queue.push(item);

    expect(drain(queue)).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test("pops the same items it was given, duplicates included", () => {
    const queue = makeQueue();
    for (const item of [3, 1, 3, 2, 1]) queue.push(item);

    expect(drain(queue)).toEqual([1, 1, 2, 3, 3]);
});

test("an item pushed between pops takes its place among the rest", () => {
    const queue = makeQueue();
    for (const item of [4, 2, 6]) queue.push(item);

    expect(queue.pop()).toBe(2);
    queue.push(1);
    queue.push(5);

    expect(drain(queue)).toEqual([1, 4, 5, 6]);
});

test("orders many items by the comparator it was given", () => {
    const queue = new PriorityQueue<number>((first, second) => first > second);
    const items = Array.from({ length: 200 }, (_, index) => (index * 37) % 101);
    for (const item of items) queue.push(item);

    expect(drain(queue)).toEqual([...items].sort((first, second) => second - first));
});
