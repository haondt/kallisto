import { getLogger } from "../log.ts";
import type { OptionsOf } from "./config-group.ts";
import { type IconSettings, IconSettingsGroup } from "./icon-settings.ts";
import { type ProgressiveSettings, ProgressiveSettingsGroup } from "./progressive-settings.ts";

const logger = getLogger("kallisto-config");

export interface Config {
    /** Null when the page hasn't turned progressive rendering on. */
    progressive: ProgressiveSettings | null;
    /** Null when the page hasn't configured icons. */
    icon: IconSettings | null;
}

export interface ConfigureOptions {
    progressive?: OptionsOf<ProgressiveSettings>;
    icon?: OptionsOf<IconSettings>;
}

class Configuration implements Config {
    #hasBeenResolved = false;
    readonly #progressive = new ProgressiveSettingsGroup();
    get progressive() {
        return this.#progressive.resolve();
    }
    readonly #icon = new IconSettingsGroup();
    get icon() {
        return this.#icon.resolve();
    }

    get #configGroups() {
        return [this.#progressive, this.#icon];
    }

    resolve(): Config {
        if (!this.#hasBeenResolved) {
            for (const group of this.#configGroups) group.resolve();
            this.#hasBeenResolved = true;
        }
        return this;
    }

    configure(options: ConfigureOptions) {
        if (this.#hasBeenResolved) logger.warnOnce("Multiple configuration sources loaded");
        this.#progressive.write(options.progressive ?? null);
        this.#icon.write(options.icon ?? null);
        return this;
    }

    reset() {
        for (const group of this.#configGroups) group.reset();
        this.#hasBeenResolved = false;
    }
}

const configuration = new Configuration();

export function getConfig(): Config {
    return configuration.resolve();
}

/**
 * Sets the configuration from script, replacing the `<meta name="kallisto-config">` tag and any earlier call: a group
 * left out is off. It marks `<html>` for the stylesheet, which also reads progressive rendering from there. Call it
 * before any element is defined.
 */
export function configure(options: ConfigureOptions = {}) {
    configuration.configure(options);
}

export function resetConfiguration() {
    configuration.reset();
}
