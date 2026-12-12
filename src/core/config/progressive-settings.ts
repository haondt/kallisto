import { parseDuration } from "../humanize.ts";
import { getLogger } from "../log.ts";
import { ConfigGroup, type OptionsOf } from "./config-group.ts";

export const PROGRESSIVE_ATTRIBUTE = "data-k-progressive";
export const SCRIPT_PROGRESSIVE_ATTRIBUTE = "data-kallisto-progressive";
const SCRIPT_PROGRESSIVE_OFF = "off";

/** The token for `ProgressiveSettings.unreadyStyle`, which the stylesheet reads from the tag itself. */
export const UNREADY_STYLE_TOKEN = "unreadystyle";

export const UNREADY_STYLES = {
    contentVisibility: "content-visibility",
    visibility: "visibility",
} as const;
export type UnreadyStyle = (typeof UNREADY_STYLES)[keyof typeof UNREADY_STYLES];

export const PROGRESSIVE_DURING = {
    always: "always",
    load: "load",
} as const;
export type ProgressiveDuring = (typeof PROGRESSIVE_DURING)[keyof typeof PROGRESSIVE_DURING];

export const PROGRESSIVE_ORDERS = {
    document: "document",
    breadth: "breadth",
} as const;
export type ProgressiveOrder = (typeof PROGRESSIVE_ORDERS)[keyof typeof PROGRESSIVE_ORDERS];

const logger = getLogger("kallisto-config");

export class ProgressiveSettings {
    /** How long first renders may run before the browser gets a frame, as a timespan such as `16ms` or `0.016s`. */
    minBlockLimit = "16ms";
    /** How far that time may rise when frames take longer than `minBlockLimit`, as a timespan. */
    maxBlockLimit = "100ms";
    /** How an element is hidden until it renders. */
    unreadyStyle: UnreadyStyle = UNREADY_STYLES.contentVisibility;
    /** Whether elements added after the page has loaded are rendered progressively too. */
    during: ProgressiveDuring = PROGRESSIVE_DURING.always;
    /** Which waiting element renders next: the earliest in the document, or the shallowest. */
    order: ProgressiveOrder = PROGRESSIVE_ORDERS.document;

    #minBlockLimitMs: number;
    #maxBlockLimitMs: number;

    get minBlockLimitMs() {
        return this.#minBlockLimitMs;
    }

    get maxBlockLimitMs() {
        return this.#maxBlockLimitMs;
    }

    constructor(minBlockLimitMs: number = 16, maxBlockLimitMs: number = 100) {
        this.#minBlockLimitMs = minBlockLimitMs;
        this.#maxBlockLimitMs = maxBlockLimitMs;
    }
}

export class ProgressiveSettingsGroup extends ConfigGroup<ProgressiveSettings> {
    protected get attribute() {
        return PROGRESSIVE_ATTRIBUTE;
    }

    protected makeSettings() {
        return new ProgressiveSettings();
    }

    protected validateSettings(settings: ProgressiveSettings) {
        const defaults = this.makeSettings();
        const minBlockLimitMs = this.#parseBlockLimit(settings.minBlockLimit);
        const maxBlockLimitMs = this.#parseBlockLimit(settings.maxBlockLimit);

        const validatedSettings = new ProgressiveSettings(
            minBlockLimitMs ?? defaults.minBlockLimitMs,
            maxBlockLimitMs ?? defaults.maxBlockLimitMs,
        );
        if (minBlockLimitMs !== null) validatedSettings.minBlockLimit = settings.minBlockLimit;
        if (maxBlockLimitMs !== null) validatedSettings.maxBlockLimit = settings.maxBlockLimit;
        validatedSettings.unreadyStyle = this.#parseChoice(
            settings.unreadyStyle,
            UNREADY_STYLES,
            defaults.unreadyStyle,
        );
        validatedSettings.during = this.#parseChoice(settings.during, PROGRESSIVE_DURING, defaults.during);
        validatedSettings.order = this.#parseChoice(settings.order, PROGRESSIVE_ORDERS, defaults.order);
        return validatedSettings;
    }

    override write(options: OptionsOf<ProgressiveSettings> | null) {
        super.write(options);
        this.#setDocumentProgressiveAttribute(this.resolve());
    }

    override reset() {
        super.reset();
        if (typeof document === "undefined") return;
        document.documentElement.removeAttribute(SCRIPT_PROGRESSIVE_ATTRIBUTE);
    }

    #setDocumentProgressiveAttribute(settings: ProgressiveSettings | null) {
        if (typeof document === "undefined") return;
        document.documentElement.setAttribute(
            SCRIPT_PROGRESSIVE_ATTRIBUTE,
            settings?.unreadyStyle ?? SCRIPT_PROGRESSIVE_OFF,
        );
    }

    #parseChoice<T extends string>(value: string, choices: Record<string, T>, fallback: T) {
        const choice = Object.values(choices).find((candidate) => candidate === value);
        if (choice === undefined) logger.warnOnce(`ignored "${value}"`, [PROGRESSIVE_ATTRIBUTE]);
        return choice ?? fallback;
    }

    #parseBlockLimit(value: string) {
        const milliseconds = parseDuration(value);
        if (milliseconds !== null && milliseconds > 0) return milliseconds;
        logger.warnOnce(`ignored block limit "${value}"`, [PROGRESSIVE_ATTRIBUTE]);
        return null;
    }
}
