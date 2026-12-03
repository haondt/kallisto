import { join, normalize } from "node:path";
import { DIST_DIR } from "./paths";

// Port 0 picks a free one
export function startServer(port: number) {
    return Bun.serve({
        port,
        async fetch(request) {
            const { pathname } = new URL(request.url);
            const relativePath = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
            const filePath = normalize(join(DIST_DIR, relativePath));
            if (!filePath.startsWith(DIST_DIR)) return new Response("Not found", { status: 404 });
            const file = Bun.file(filePath);
            if (!(await file.exists())) return new Response("Not found", { status: 404 });
            return new Response(file);
        },
    });
}

if (import.meta.main) {
    const server = startServer(Number(process.env.PERF_PORT ?? 4100));
    console.log(`serving ${DIST_DIR} on ${server.url}`);
}
