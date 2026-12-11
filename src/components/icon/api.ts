import { registerIcon } from "./registry.ts";

export function defineIcons(icons: Record<string, string>) {
    for (const [name, svg] of Object.entries(icons)) {
        registerIcon(name, svg);
    }
}
