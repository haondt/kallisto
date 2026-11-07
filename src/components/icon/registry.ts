import { type LucideIconNode, lucideSvg, toLucideName } from "./lucide.ts";
import { cleanSvg } from "./svg.ts";
import { isValidIconName, warnOnce } from "./utils.ts";

const registeredIcons = new Map<string, string>();
const lucideIcons = new Map<string, LucideIconNode>();

export function registerIcon(name: string, svg: string) {
    if (!isValidIconName(name)) {
        warnOnce(`ignored icon "${name}", which is not a valid name`);
        return null;
    }
    const cleaned = cleanSvg(svg);
    if (!cleaned) {
        warnOnce(`ignored icon "${name}", which is not a valid <svg>`);
        return null;
    }
    registeredIcons.set(name, cleaned);
    return cleaned;
}

export function registerLucideIcons(icons: Record<string, LucideIconNode>) {
    for (const [name, node] of Object.entries(icons)) {
        lucideIcons.set(name, node);
    }
}

export function tryGetRegisteredIcon(name: string) {
    const registeredIcon = registeredIcons.get(name);
    if (registeredIcon) return registeredIcon;

    const lucideName = toLucideName(name);
    const lucideNode = lucideIcons.get(lucideName);
    if (!lucideNode) return null;

    const converted = lucideSvg(lucideNode);
    if (!converted) {
        warnOnce(`registerLucideIcons: ignored "${name}", whose shapes are not valid`);
        return null;
    }

    registeredIcons.set(name, converted);
    return converted;
}
