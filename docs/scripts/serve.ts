// Serves docs/dist under the site's base path, and nothing outside it, the way a static host does: a file as itself, a
// folder as its index.html (with a redirect to the trailing slash), anything else as 404 (docs/dist/404.html if there
// is one). Build first: `bun docs/scripts/build.ts`.
import { join, normalize, resolve } from "node:path";
import { base } from "../src/config.ts";

const root = resolve(import.meta.dir, "../dist");
const port = Number(process.env.PORT ?? 3000);

async function find(pathname: string) {
    const path = normalize(join(root, decodeURIComponent(pathname)));
    if (path !== root && !path.startsWith(`${root}/`)) return null;
    const file = Bun.file(path);
    if (pathname.endsWith("/") || path === root) {
        const index = Bun.file(join(path, "index.html"));
        return (await index.exists()) ? index : null;
    }
    if (await file.exists()) return file;
    return null;
}

Bun.serve({
    port,
    async fetch(req) {
        const url = new URL(req.url);
        const { search } = url;
        // A request for the base without its trailing slash, as for any folder.
        if (url.pathname === base.slice(0, -1)) return Response.redirect(`${base}${search}`, 301);
        if (!url.pathname.startsWith(base)) return new Response("not found", { status: 404 });
        const pathname = url.pathname.slice(base.length - 1);
        const file = await find(pathname);
        if (file) return new Response(file);
        // A folder without its trailing slash.
        if (
            !pathname.endsWith("/") &&
            (await Bun.file(join(root, decodeURIComponent(pathname), "index.html")).exists())
        )
            return Response.redirect(`${base.slice(0, -1)}${pathname}/${search}`, 301);
        const notFound = Bun.file(`${root}/404.html`);
        return (await notFound.exists())
            ? new Response(notFound, { status: 404 })
            : new Response("not found", { status: 404 });
    },
});

console.log(`demo: http://localhost:${port}${base}`);
