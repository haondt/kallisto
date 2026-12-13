import { ConfigGroup } from "./config-group.ts";

export const ICON_ATTRIBUTE = "data-k-icon";

export class IconSettings {
    /** Where to fetch icons that aren't built in, as `<name>.svg`. */
    base?: string;
    /** Where to fetch icons named `<prefix>:<name>`, by prefix. */
    namedBases: Record<string, string> = {};
}

export class IconSettingsGroup extends ConfigGroup<IconSettings> {
    protected get attribute() {
        return ICON_ATTRIBUTE;
    }

    protected makeSettings() {
        return new IconSettings();
    }

    protected validateSettings(settings: IconSettings) {
        return settings;
    }
}
