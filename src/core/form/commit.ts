export interface CommitOptions {
    /** The text the user is editing. */
    value: () => string;
    /** Rewrites the text into its final form. */
    normalize: () => void;
    /** Called when the finished text differs from what it was when the edit began. */
    changed: () => void;
}

/**
 * Finishes an edit on Enter, on leaving the host, and on `commit()`. A browser's own `change` isn't enough: Firefox
 * fires it only when the text differs from its record of the last committed text, and a script writing the text back,
 * as `normalize` does, leaves that record stale. Editing back to the stale text then goes unnoticed.
 */
export class CommitEdits {
    #options: CommitOptions;
    #committed: string | undefined;

    constructor(host: HTMLElement, options: CommitOptions) {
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
        this.#options.normalize();
        const value = this.#options.value();
        if (value === this.#committed) return;
        this.#committed = value;
        this.#options.changed();
    }
}
