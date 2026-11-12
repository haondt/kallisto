interface SwapListeners {
    /** A swap task has settled. `root` is its target or a node it added, and is still in the document. */
    settled(root: Element): void;
    /** A swap is over, or failed part way. `root` is each root that settled, with none inside another. */
    completed(root: Element): void;
}

/** What htmx 4 hands the swap events: the swap's context, and the tasks it will carry out. */
type SwapDetail = { ctx: object; tasks: object[] };
type SettleDetail = { task: { target: Element }; newContent: Iterable<Node> };

function withoutNested(roots: Iterable<Element>) {
    const all = [...roots];
    return all.filter((root) => !all.some((other) => other !== root && other.contains(root)));
}

/**
 * Reports the parts of the document that an htmx swap changed, so an element that the swap reused instead of
 * reconnecting can be put right. Does nothing when the page has no htmx.
 */
export function listenForHtmxSwaps({ settled, completed }: SwapListeners) {
    // The server-side docs build loads the components without a document.
    if (typeof document === "undefined") return;
    const swapOfTask = new WeakMap<object, object>();
    const settledRootsOfSwap = new WeakMap<object, Set<Element>>();

    document.addEventListener("htmx:before:swap", (e) => {
        const { ctx, tasks } = (e as CustomEvent<SwapDetail>).detail;
        for (const task of tasks) swapOfTask.set(task, ctx);
        settledRootsOfSwap.set(ctx, new Set());
    });

    // A morph leaves the response's own copy of the new nodes detached, so only the roots in the document count.
    document.addEventListener("htmx:after:settle", (e) => {
        const { task, newContent } = (e as CustomEvent<SettleDetail>).detail;
        const candidates = [task.target, ...newContent].filter((node): node is Element => node instanceof Element);
        const roots = withoutNested(candidates.filter((root) => root.isConnected));
        const swap = swapOfTask.get(task);
        for (const root of roots) {
            settled(root);
            if (swap) settledRootsOfSwap.get(swap)?.add(root);
        }
    });

    // `after:swap` doesn't fire when a task throws, and `finally:swap` does.
    document.addEventListener("htmx:finally:swap", (e) => {
        const { ctx } = (e as CustomEvent<{ ctx: object }>).detail;
        const roots = settledRootsOfSwap.get(ctx);
        settledRootsOfSwap.delete(ctx);
        if (!roots) return;
        for (const root of withoutNested([...roots].filter((root) => root.isConnected))) completed(root);
    });
}
