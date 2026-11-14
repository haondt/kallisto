import { KallistoAfterEvent, KallistoEvent } from "./base.ts";

// A `k-copy-button` is about to copy `text` to the clipboard. Cancel it to copy nothing.
export class KCopyBeforeCopyEvent extends KallistoEvent<{ text: string }> {
    static readonly type = "k:copy:beforecopy";
    constructor(source: Element | null, text: string) {
        super(KCopyBeforeCopyEvent.type, source, { text });
    }
}

// A `k-copy-button` copied `text` to the clipboard.
export class KCopyAfterCopyEvent extends KallistoAfterEvent<{ text: string }> {
    static readonly type = "k:copy:aftercopy";
    constructor(source: Element | null, text: string) {
        super(KCopyAfterCopyEvent.type, source, { text });
    }
}

declare global {
    interface HTMLElementEventMap {
        [KCopyBeforeCopyEvent.type]: KCopyBeforeCopyEvent;
        [KCopyAfterCopyEvent.type]: KCopyAfterCopyEvent;
    }
}
