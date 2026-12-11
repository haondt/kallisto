import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { ElementObservers } from "../../core/observe.ts";
import { highlight } from "../../core/prism/highlight.ts";
import { splitLines, splitTokens, trimEnds, trimMargin } from "../../core/string.ts";
import "../code/default-languages.ts";
import "../copy-button/copy-button.ts";
import "../icon-button/icon-button.ts";
import type { KIconButton } from "../icon-button/icon-button.ts";
import { styles } from "./code-block.styles.ts";
import { K_CODE_BLOCK } from "./tag.ts";

export const CODE_CONTROLS = { copy: "copy", wrap: "wrap" } as const;
export type CodeControl = (typeof CODE_CONTROLS)[keyof typeof CODE_CONTROLS];

const TRIM_DISABLED = "none";

/**
 * A highlighted block of code.
 *
 * Markup in the element is parsed as HTML, so escape `<` and `&`, put the code in `<script type="text/plain">`, or use `code`.
 *
 * @csspart box - the block
 * @csspart controls - the row of buttons
 * @csspart pre - the scrolling `pre`
 */
@customElement(K_CODE_BLOCK)
export class KCodeBlock extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor language = "";
    /** The code, instead of the element's content. */
    @property() accessor code: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor lineNumbers = false;
    @property() accessor controls = "";

    /**
     * The characters removed from both ends of the code: whitespace when empty, none of them for `none`.
     * Applied after `trim:margin`.
     */
    @property() accessor trim = "";
    /** The characters removed from the start, in place of `trim`. */
    @property({ attribute: "trim:start" }) accessor trimStart: string | null = null;
    /** The characters removed from the end, in place of `trim`. */
    @property({ attribute: "trim:end" }) accessor trimEnd: string | null = null;
    /** The leading characters the lines share, removed from every line: spaces and tabs when empty, none of them for `none`. */
    @property({ attribute: "trim:margin" }) accessor trimMargin = "";

    /** Whether lines wrap. The wrap button toggles it. */
    @property({ type: Boolean, reflect: true }) accessor wrapped = false;
    @state() accessor content = "";

    constructor() {
        super();
        new ElementObservers(this).observeHostMutations({ childList: true, characterData: true, subtree: true }, () =>
            this.#readContent(),
        );
    }

    override activatedCallback() {
        super.activatedCallback();
        this.#readContent();
    }

    #readContent() {
        this.content = this.textContent ?? "";
    }

    #resolveTrimCharacters(characters: string | null) {
        return characters === TRIM_DISABLED ? null : characters;
    }

    get source() {
        let text = (this.code ?? this.content).replace(/\r\n?/g, "\n");
        const margin = this.#resolveTrimCharacters(this.trimMargin);
        if (margin !== null) text = trimMargin(text, margin);
        return trimEnds(
            text,
            this.#resolveTrimCharacters(this.trimStart ?? this.trim),
            this.#resolveTrimCharacters(this.trimEnd ?? this.trim),
        );
    }

    // The button toggles itself, so wrapping takes its state from it.
    #syncWrapped(e: Event) {
        this.wrapped = (e.currentTarget as KIconButton).toggled;
    }

    #controls() {
        const wanted = splitTokens(this.controls);
        if (!Object.values(CODE_CONTROLS).some((c) => wanted.includes(c))) return nothing;
        return html`<div part="controls" class="controls">
            ${
                wanted.includes("wrap")
                    ? html`<k-icon-button
                          class="wrap"
                          icon="wrap-text"
                          label="Wrap lines"
                          color="accent"
                          toggleable
                          ?toggled=${this.wrapped}
                          @click=${this.#syncWrapped}
                      ></k-icon-button>`
                    : nothing
            }
            ${wanted.includes("copy") ? html`<k-copy-button .text=${this.source}></k-copy-button>` : nothing}
        </div>`;
    }

    protected override render() {
        const lines = splitLines(highlight(this.source, this.language));
        const rows = lines.map((line) => `<span class="line"><span class="text">${line}</span></span>`).join("");
        return html`<div part="box" class="box">
            ${this.#controls()}
            <pre
                part="pre"
                tabindex="0"
                class=${[this.wrapped ? "wrapped" : "", this.lineNumbers ? "numbered" : ""].join(" ")}
                style="--_digits: ${String(lines.length).length}"
            ><code>${unsafeHTML(rows)}</code></pre>
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CODE_BLOCK]: KCodeBlock;
    }
}
