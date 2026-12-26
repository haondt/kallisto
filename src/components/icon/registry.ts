import { getLogger } from "../../core/log.ts";
import { K_ICON } from "./icon.tag.ts";
import { toLucideName } from "./lucide.ts";
import { cleanSvg } from "./svg.ts";
import { isValidIconName } from "./utils.ts";

const logger = getLogger(K_ICON);

const registeredIcons = new Map<string, string>();
const lucideIcons = new Map<string, string>();

export function registerIcon(name: string, svg: string) {
    if (!isValidIconName(name)) {
        logger.warnOnce(`ignored icon "${name}", which is not a valid name`);
        return null;
    }
    const cleaned = cleanSvg(svg);
    if (!cleaned) {
        logger.warnOnce(`ignored icon "${name}", which is not a valid <svg>`);
        return null;
    }
    registeredIcons.set(name, cleaned);
    return cleaned;
}

export function registerLucideIcons(icons: Record<string, string>) {
    for (const [name, svg] of Object.entries(icons)) {
        lucideIcons.set(name, svg);
    }
}

export function tryGetRegisteredIcon(name: string) {
    const registeredIcon = registeredIcons.get(name);
    if (registeredIcon) return registeredIcon;

    const lucideName = toLucideName(name);
    const lucideSvg = lucideIcons.get(lucideName);
    if (!lucideSvg) return null;

    const converted = cleanSvg(lucideSvg);
    if (!converted) {
        logger.warnOnce(`registerLucideIcons: ignored "${name}", which is not a valid <svg>`);
        return null;
    }

    registeredIcons.set(name, converted);
    return converted;
}
