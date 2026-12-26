import { html, nothing, type PropertyValues } from "lit";
import { customElement, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import { bindAriaToContext } from "../../core/form/bind.ts";
import type { Htmx4FileControl } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { missingProblem } from "../../core/form/validity.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { styles } from "./file-control.styles.ts";
import { K_FILE_CONTROL } from "./file-control.tag.ts";
import "../status/status.ts";

/**
 * A file picker that takes part in its form (see `KallistoFormControl`): the chosen file is submitted under `name`.
 *
 * @fires change - when a file is chosen
 * @csspart picker - the box that shows the file's name
 * @csspart preview - the thumbnail of an image file, when `preview` is set
 */
@customElement(K_FILE_CONTROL)
export class KFileControl extends KallistoFormControl implements Htmx4FileControl {
    static override styles = styles;

    /** The types the picker offers, as for a native file input. */
    @property() accessor accept = "";
    /** Shown while no file is chosen. */
    @property() accessor placeholder = "";

    /** Shows a thumbnail when the chosen file is an image. */
    @property({ type: Boolean, reflect: true }) accessor preview = false;

    /** The chosen file. */
    @property({ attribute: false }) accessor file: File | null = null;

    @state() private accessor previewUrl: string | null = null;

    override deactivatedCallback() {
        super.deactivatedCallback();
        this.setPreviewUrl(null);
    }

    protected override willUpdate(changed: PropertyValues<this>) {
        super.willUpdate(changed);
        if (changed.has("file") || changed.has("preview")) {
            const show = this.preview && this.file?.type.startsWith("image/");
            this.setPreviewUrl(show && this.file ? URL.createObjectURL(this.file) : null);
        }
    }

    private setPreviewUrl(url: string | null) {
        if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
        this.previewUrl = url;
    }

    constructor() {
        super();
        bindAriaToContext(this, () => this.anchorElement);
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector("input");
    }

    protected check() {
        return this.required && !this.file ? [missingProblem("valueMissingFile")] : [];
    }

    // With nothing chosen a native file input still sends an entry, a file with no name and no content.
    protected get formValue() {
        return this.file ?? new File([], "");
    }

    /** As for a native file input: htmx 4 sends the `files` of what says it is a `file`. */
    get type() {
        return "file" as const;
    }

    /** The chosen files: none, or the one. */
    get files() {
        return this.file ? [this.file] : [];
    }

    protected resetValue() {
        const input = this.anchorElement;
        if (input) input.value = "";
        this.file = null;
    }

    protected renderControl() {
        return html`<div class="control picker" part="picker">
            ${this.previewUrl ? html`<img class="preview" part="preview" src=${this.previewUrl} alt="" />` : nothing}
            <span class="name ${this.file ? "" : "empty"}">${this.file?.name ?? (this.placeholder || t(msg("filePlaceholder")))}</span>
            <input
                type="file"
                accept=${ifDefined(this.accept || undefined)}
                ?required=${this.required}
                ?disabled=${this.disabled}
                @change=${(e: Event) => {
                    this.file = (e.target as HTMLInputElement).files?.[0] ?? null;
                    this.emitChange();
                }}
            />${this.renderStatus()}
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_FILE_CONTROL]: KFileControl;
    }
}
