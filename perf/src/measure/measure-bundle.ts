import { brotliCompressSync, gzipSync } from "node:zlib";
import { chromium } from "playwright";
import type { BundleSize } from "../types";

const BUNDLE_RESOURCE_TYPES = new Set(["script", "stylesheet"]);

// The JS and CSS the page loads over the network. Inline scripts and styles are not counted
export async function measureBundleSize(url: string): Promise<BundleSize> {
    const browser = await chromium.launch();
    try {
        const page = await browser.newPage();
        const bodies: Promise<Buffer>[] = [];
        page.on("response", (response) => {
            if (BUNDLE_RESOURCE_TYPES.has(response.request().resourceType())) bodies.push(response.body());
        });
        await page.goto(url, { waitUntil: "networkidle" });
        const buffers = await Promise.all(bodies);
        return {
            rawBytes: buffers.reduce((sum, buffer) => sum + buffer.length, 0),
            gzipBytes: buffers.reduce((sum, buffer) => sum + gzipSync(buffer).length, 0),
            brotliBytes: buffers.reduce((sum, buffer) => sum + brotliCompressSync(buffer).length, 0),
        };
    } finally {
        await browser.close();
    }
}
