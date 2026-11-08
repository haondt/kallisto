import type { PropsWithChildren } from "@kitajs/html";
import { url } from "../config.ts";

export function Page({ title, children }: PropsWithChildren<{ title: string }>) {
    return (
        <>
            {"<!doctype html>"}
            <html lang="en">
                <head>
                    <meta charset="utf-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
                    <title>{title}</title>
                    <meta name="k-icon-base" content={url("icons/")} />
                    <link rel="icon" type="image/svg+xml" href={url("favicon.svg")} />
                    <link rel="stylesheet" href={url("assets/client.css")} />
                    <script src={url("vendor/htmx.org/4.0.0/dist/htmx.min.js")} />
                    <script type="module" src={url("assets/client.js")} />
                </head>
                <body>{children}</body>
            </html>
        </>
    );
}
