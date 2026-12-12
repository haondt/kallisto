import { getLogger } from "../log.ts";

export const CONFIG_META_NAME = "kallisto-config";

const logger = getLogger("kallisto-config");

/** The string fields of a settings class, all optional: what a script may pass to `configure`. */
export type OptionsOf<T> = Partial<{ [K in keyof T as T[K] extends string | undefined ? K : never]: T[K] }>;

export abstract class ConfigGroup<TSettings extends object> {
    #settings: TSettings | null | undefined = undefined;

    protected abstract get attribute(): string;
    protected abstract makeSettings(): TSettings;
    protected abstract validateSettings(settings: TSettings): TSettings;

    #readConfigElement(): Record<string, string> | null {
        const attr = document.head
            ?.querySelector<HTMLMetaElement>(`:scope > meta[name="${CONFIG_META_NAME}"]`)
            ?.getAttribute(this.attribute);
        if (attr === undefined || attr === null) return null;
        const tokens: Record<string, string> = {};
        for (const token of attr.split(/\s+/).filter(Boolean)) {
            const separator = token.indexOf(":");
            if (separator === -1) tokens[token] = "";
            else tokens[token.slice(0, separator)] = token.slice(separator + 1);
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
        const values: Record<string, string> = {};
        for (const [configElementKey, value] of Object.entries(config)) {
            const settingsKey = settingsKeyByConfigElementKey.get(configElementKey);
            if (settingsKey === undefined)
                logger.warnOnce(`ignored unknown key "${this.attribute}:${configElementKey}"`);
            else values[settingsKey] = value;
        }
        return this.validateSettings(Object.assign(constructedSettings, values));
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
