// What the playground's build step, its page and its client script agree on.

export const PLAYGROUND_THEMES = [
    "ichor",
    "anemone",
    "forge",
    "coral",
    "hex",
    "nacre",
    "dark",
    "olympus",
    "light",
] as const;
export const PLAYGROUND_DEFAULT_THEME: (typeof PLAYGROUND_THEMES)[number] = "ichor";

/** The files of the library's CDN flavor that every preview loads. */
export const PLAYGROUND_LIBRARY_FILES = ["kallisto.min.css", "kallisto.extras.min.css", "kallisto.min.js"] as const;

/** The `id` of the preview's theme `<link>`, which a theme change points at another stylesheet. */
export const PLAYGROUND_THEME_LINK_ID = "theme";

/** The `id` of the preview's `<k-device>`, which holds the rendered markup and which a device change sets the value of. */
export const PLAYGROUND_DEVICE_SCOPE_ID = "device";

/** The `id`s of the playground's elements that the client script drives. */
export const PLAYGROUND_IDS = {
    playgroundMarkup: "playground-markup",
    playgroundTheme: "playground-theme",
    playgroundDevice: "playground-device",
    playgroundPreview: "playground-preview",
} as const;

export function getPlaygroundThemeFileName(theme: (typeof PLAYGROUND_THEMES)[number]) {
    return `kallisto.${theme}.min.css`;
}
