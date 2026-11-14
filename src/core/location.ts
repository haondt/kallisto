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
