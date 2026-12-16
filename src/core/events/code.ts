import { KallistoAfterEvent } from "./base.ts";

// A language was registered into Kallisto's Prism, so code in that language can be highlighted now.
export class KCodeLanguageEvent extends KallistoAfterEvent<{ language: string }> {
    static readonly type = "k:code:language";
    constructor(source: Element | null, language: string) {
        super(KCodeLanguageEvent.type, source, { language });
    }
}

// Kallisto installed its Prism, so a language script that loaded before it can register now.
export class KCodePrismEvent extends KallistoAfterEvent<Record<never, never>> {
    static readonly type = "k:code:prism";
    constructor(source: Element | null) {
        super(KCodePrismEvent.type, source, {});
    }
}

declare global {
    interface DocumentEventMap {
        [KCodeLanguageEvent.type]: KCodeLanguageEvent;
        [KCodePrismEvent.type]: KCodePrismEvent;
    }
}
