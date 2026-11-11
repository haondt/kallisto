// `crypto.randomUUID()` is only there on secure pages; `getRandomValues` is there on every page.
export function createRandomId() {
    return Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join("");
}
