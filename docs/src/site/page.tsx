import type { PropsWithChildren } from "@kitajs/html";
import { getAssetUrl, LOADER_FILE, url } from "../config.ts";

export function Page({ title, children }: PropsWithChildren<{ title: string }>) {
    return (
        <>
            {"<!doctype html>"}
            <html lang="en">
                <head>
                    <meta charset="utf-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
                    <title>{title}</title>
                    <link rel="icon" type="image/svg+xml" href={url("favicon.svg")} />
                    <link rel="stylesheet" href={getAssetUrl("client.css")} />
                    <script src={url("vendor/htmx.org/4.0.0/dist/htmx.min.js")} />
                    <link rel="modulepreload" href={getAssetUrl("client.js")} />
                    <script src={getAssetUrl(LOADER_FILE)} data-k-src={getAssetUrl("client.js")} defer />
                </head>
                <body>{children}</body>
            </html>
        </>
    );
}
