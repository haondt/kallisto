import { Glob } from "bun";
import { cssPlugin } from "../scripts/css/plugin.ts";

const port = Number(process.env.PORT ?? 3000);
const dir = import.meta.dir;

const names = () => [...new Glob("*.html").scanSync({ cwd: `${dir}/components` })].map((f) => f.replace(/\.html$/, "")).sort();
const label = (name: string) => name[0]!.toUpperCase() + name.slice(1).replace(/-/g, " ");

const sidebar = (active: string) =>
    [{ path: "", label: "Overview" }, ...names().map((n) => ({ path: n, label: label(n) }))]
        .map(
            (p) => `
      <k-sidebar-item href="/${p.path}" ${p.path === active ? "active" : ""} hx-get="/${p.path}" hx-target="#content"
          hx-push-url="true" hx-on:click="event.preventDefault()">${p.label}</k-sidebar-item>`,
        )
        .join("");

const html = (body: string) => new Response(body, { headers: { "content-type": "text/html; charset=utf-8", vary: "HX-Request" } });

// demo/client.ts (every component and the stylesheet) is bundled on each request, so edits show up on reload.
async function assets() {
    const result = await Bun.build({ entrypoints: [`${dir}/client.ts`], target: "browser", sourcemap: "inline", plugins: [cssPlugin] });
    if (!result.success) throw new AggregateError(result.logs, "demo build failed");
    return new Map(result.outputs.map((o) => [o.path.split("/").pop()!, o]));
}

Bun.serve({
    port,
    async fetch(req) {
        const { pathname } = new URL(req.url);

        if (pathname.startsWith("/assets/")) {
            const asset = (await assets()).get(pathname.slice("/assets/".length));
            return asset ? new Response(asset) : new Response("not found", { status: 404 });
        }
        if (pathname === "/favicon.svg") return new Response(Bun.file(`${dir}/favicon.svg`));
        if (pathname === "/vendor/htmx.min.js") return new Response(Bun.file(`${dir}/vendor/htmx.min.js`));

        const name = pathname.slice(1);
        if (name && !names().includes(name)) return new Response("not found", { status: 404 });

        const content = await Bun.file(name ? `${dir}/components/${name}.html` : `${dir}/home.html`).text();
        if (req.headers.has("HX-Request")) return html(content);
        const layout = await Bun.file(`${dir}/layout.html`).text();
        return html(layout.replace("{{sidebar}}", sidebar(name)).replace("{{content}}", content));
    },
});

console.log(`demo: http://localhost:${port}`);
