import { getLogger } from "../log.ts";

export const CONFIG_META_NAME = "kallisto-config";

const logger = getLogger("kallisto-config");

/** The string and string-map fields of a settings class, all optional: what a script may pass to `configure`. */
export type OptionsOf<T> = Partial<{
    [K in keyof T as T[K] extends string | Record<string, string> | undefined ? K : never]: T[K];
}>;

type ConfigValue = string | { [key: string]: ConfigValue };

function mergeNested(base: unknown, override: ConfigValue): unknown {
    if (typeof base !== "object" || base === null || typeof override === "string") return override;
    const merged: { [key: string]: unknown } = { ...base };
    for (const [key, value] of Object.entries(override))
        Object.defineProperty(merged, key, {
            value: mergeNested(merged[key], value),
            enumerable: true,
            writable: true,
            configurable: true,
        });
    return merged;
}

export abstract class ConfigGroup<TSettings extends object> {
    #settings: TSettings | null | undefined = undefined;

    protected abstract get attribute(): string;
    protected abstract makeSettings(): TSettings;
    protected abstract validateSettings(settings: TSettings): TSettings;

    #readConfigElement(): Record<string, ConfigValue> | null {
        const attr = document.head
            ?.querySelector<HTMLMetaElement>(`:scope > meta[name="${CONFIG_META_NAME}"]`)
            ?.getAttribute(this.attribute);
        if (attr === undefined || attr === null) return null;
        const tokens: Record<string, ConfigValue> = Object.create(null);
        for (const token of attr.split(/\s+/).filter(Boolean)) {
            const separatorIndex = token.indexOf("=");
            const path = (separatorIndex === -1 ? token : token.slice(0, separatorIndex)).toLowerCase().split(":");
            const key = path.pop()!;
            let node = tokens;
            for (const segment of path) {
                const child = node[segment];
                if (typeof child === "object") node = child;
                else node = node[segment] = Object.create(null) as { [key: string]: ConfigValue };
            }
            node[key] = separatorIndex === -1 ? "" : token.slice(separatorIndex + 1);
        }
        return tokens;
    }

    #readSettingsFromConfigElement() {
        const config = this.#readConfigElement();
        if (config === null) return null;
        const constructedSettings = this.makeSettings();
        const settingsKeyByConfigElementKey = new Map(
            Object.keys(constructedSettings).map((settingsKey) => [settingsKey.toLowerCase(), settingsKey]),
        );
        const settings = constructedSettings as Record<string, unknown>;
        for (const [configElementKey, value] of Object.entries(config)) {
            const settingsKey = settingsKeyByConfigElementKey.get(configElementKey);
            if (settingsKey === undefined)
                logger.warnOnce(`ignored unknown key "${this.attribute}:${configElementKey}"`);
            else settings[settingsKey] = mergeNested(settings[settingsKey], value);
        }
        return this.validateSettings(constructedSettings);
    }

    resolve(): TSettings | null {
        if (this.#settings === undefined) this.#settings = this.#readSettingsFromConfigElement();
        return this.#settings;
    }

    write(options: OptionsOf<TSettings> | null) {
        this.#settings = options === null ? null : this.validateSettings(Object.assign(this.makeSettings(), options));
    }

    reset() {
        this.#settings = undefined;
    }
}
