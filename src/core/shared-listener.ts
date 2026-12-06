import type { Releasable } from "./releasable.ts";

/**
 * One source of change that any number of listeners share. `attach` starts watching it, and is called with the first
 * listener and released with the last, so nothing is watched while nobody listens. `listen` returns a handle that stops
 * that listener, and `notify` calls every listener.
 */
export function createSharedListener(attach: (notify: () => void) => Releasable) {
    const listeners = new Set<() => void>();
    let detach: Releasable | undefined;

    function notify() {
        for (const listener of listeners) listener();
    }

    function listen(listener: () => void): Releasable {
        listeners.add(listener);
        if (listeners.size === 1) detach = attach(notify);
        let stopped = false;
        return {
            release() {
                if (stopped) return;
                stopped = true;
                if (listeners.delete(listener) && listeners.size === 0) {
                    detach?.release();
                    detach = undefined;
                }
            },
        };
    }

    return { listen, notify };
}
