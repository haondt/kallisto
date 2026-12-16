import { KCodeLanguageEvent, KCodePrismEvent } from "../events/code.ts";

type PrismInstance = { languages: Record<string, unknown> };

function registerAndAnnounce(language: string, register: (Prism: PrismInstance) => void, Prism: PrismInstance) {
    if (language in Prism.languages) return;
    register(Prism);
    if (typeof document !== "undefined") {
        document.dispatchEvent(new KCodeLanguageEvent(null, language));
    }
}

/**
 * Registers a language into Kallisto's Prism and announces it. Where there is no Prism yet (a script loaded before
 * Kallisto's), it waits for Kallisto to install one.
 */
export function registerLanguage(
    language: string,
    register: (Prism: PrismInstance) => void,
    Prism: PrismInstance | undefined,
) {
    if (Prism) registerAndAnnounce(language, register, Prism);
    else {
        document.addEventListener(
            KCodePrismEvent.type,
            () => registerAndAnnounce(language, register, (globalThis as { Prism?: PrismInstance }).Prism!),
            { once: true },
        );
    }
}
