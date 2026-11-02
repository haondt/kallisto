export interface EditCommitListenerOptions {
    /** The text the user is editing. */
    value: () => string;
    /** Called each time an edit finishes, before the text is compared. A control can rewrite its text here. */
    onCommit: () => void;
    /** Called when the finished text differs from what it was when the edit began. */
    onChanged: () => void;
}

/**
 * Listens for an edit to finish, on Enter, on leaving the host, and on `commit()`, and reports it through `onCommit`
 * and then, if the text is different now, `onChanged`. A browser's own `change` isn't enough: Firefox fires it only when
 * the text differs from its record of the last committed text, and a script writing the text back, as `onCommit` may,
 * leaves that record stale. Editing back to the stale text then goes unnoticed.
 */
export class EditCommitListener {
    #options: EditCommitListenerOptions;
    #committed: string | undefined;

    constructor(host: HTMLElement, options: EditCommitListenerOptions) {
        this.#options = options;
        host.addEventListener("focusin", () => {
            this.#committed = options.value();
        });
        host.addEventListener("focusout", () => this.commit());
        host.addEventListener("keydown", (e) => {
            if (e.key === "Enter") this.commit();
        });
    }

    commit() {
        this.#options.onCommit();
        const value = this.#options.value();
        if (value === this.#committed) return;
        this.#committed = value;
        this.#options.onChanged();
    }
}
