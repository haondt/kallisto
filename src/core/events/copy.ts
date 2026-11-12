import { KallistoAfterEvent, KallistoEvent } from "./base.ts";

// A `k-copy-button` is about to copy `text` to the clipboard. Cancel it to copy nothing.
export class KCopyBeforeCopyEvent extends KallistoEvent<{ text: string }> {
    static readonly type = "k:copy:beforecopy";
    constructor(text: string) {
        super(KCopyBeforeCopyEvent.type, { text });
    }
}

// A `k-copy-button` copied `text` to the clipboard.
export class KCopyAfterCopyEvent extends KallistoAfterEvent<{ text: string }> {
    static readonly type = "k:copy:aftercopy";
    constructor(text: string) {
        super(KCopyAfterCopyEvent.type, { text });
    }
}

declare global {
    interface HTMLElementEventMap {
        [KCopyBeforeCopyEvent.type]: KCopyBeforeCopyEvent;
        [KCopyAfterCopyEvent.type]: KCopyAfterCopyEvent;
    }
}
