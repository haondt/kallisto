import type { Teardown } from "./function.ts";

/**
 * One source of change that any number of listeners share. `attach` starts watching it, and is called with the first
 * listener and stopped with the last, so nothing is watched while nobody listens. `listen` returns a function that stops
 * that listener, and `notify` calls every listener.
 */
export function createSharedListener(attach: (notify: () => void) => Teardown) {
    const listeners = new Set<() => void>();
    let detach: Teardown | undefined;

    function notify() {
        for (const listener of listeners) listener();
    }

    function listen(listener: () => void): Teardown {
        listeners.add(listener);
        if (listeners.size === 1) detach = attach(notify);
        let stopped = false;
        return () => {
            if (stopped) return;
            stopped = true;
            if (listeners.delete(listener) && listeners.size === 0) {
                detach?.();
                detach = undefined;
            }
        };
    }

    return { listen, notify };
}
