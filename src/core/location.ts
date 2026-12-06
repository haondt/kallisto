import { createSharedListener } from "./shared-listener.ts";

/** The element the URL's hash points at, or null. */
export function findHashTarget() {
    const hash = location.hash.slice(1);
    if (!hash) return null;
    try {
        return document.getElementById(decodeURIComponent(hash));
    } catch {
        return null;
    }
}

/**
 * Calls back when the URL's hash changes. Returns a handle that stops it. Every listener shares one listener on
 * `window`, because each one added to it makes the next one slower to add.
 */
export const listenForHashChange = createSharedListener((notify) => {
    window.addEventListener("hashchange", notify);
    return { release: () => window.removeEventListener("hashchange", notify) };
}).listen;
