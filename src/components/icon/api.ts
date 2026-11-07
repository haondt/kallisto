import { registerIcon } from "./registry.ts";
import { configureIconBase } from "./remote.ts";

export function defineIcons(icons: Record<string, string>) {
    for (const [name, svg] of Object.entries(icons)) {
        registerIcon(name, svg);
    }
}

export function configureIcons(options: { base: string }) {
    configureIconBase(options.base);
}
