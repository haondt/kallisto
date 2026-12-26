import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { WRAPS, type Wrap } from "../../core/layout.ts";
import { ElementObservers } from "../../core/observe.ts";
import { highlight } from "../../core/prism/highlight.ts";
import { ReloadOnLanguageController } from "../../core/prism/reload-on-language.ts";
import { splitLines, splitTokens, trimEnds, trimMargin } from "../../core/string.ts";
import "../code/default-languages.ts";
import "../copy-button/copy-button.ts";
import "../icon-button/icon-button.ts";
import type { KIconButton } from "../icon-button/icon-button.ts";
import { styles } from "./code-block.styles.ts";
import { K_CODE_BLOCK } from "./code-block.tag.ts";

export const CODE_CONTROLS = { copy: "copy", wrap: "wrap" } as const;
export type CodeControl = (typeof CODE_CONTROLS)[keyof typeof CODE_CONTROLS];

/**
 * A highlighted block of code.
 *
 * Markup in the element is parsed as HTML, so escape `<` and `&`, put the code in `<script type="text/plain">`, or use `code`.
 *
 * @csspart box - the block
 * @csspart header - the bar above the code, when there is a label
 * @csspart label - the label
 * @csspart controls - the row of buttons
 *
 * @slot label - the label, in place of the `label` attribute
 * @csspart pre - the scrolling `pre`
 */
@customElement(K_CODE_BLOCK)
export class KCodeBlock extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor language = "";
    /** The code, instead of the element's content. */
    @property() accessor code: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor lineNumbers = false;
    @property({ emptyMeansOmitted: true }) accessor controls = "";
    @property() accessor label = "";
    /** The label as a filename, shown in a monospace font in place of `label`. */
    @property({ attribute: "label:filename" }) accessor labelFilename = "";

    /** The characters removed from both ends of the code, whitespace when omitted and none when empty. Applied after `trim:margin`. */
    @property() accessor trim: string | null = null;
    /** The characters removed from the start, in place of `trim`. */
    @property({ attribute: "trim:start" }) accessor trimStart: string | null = null;
    /** The characters removed from the end, in place of `trim`. */
    @property({ attribute: "trim:end" }) accessor trimEnd: string | null = null;
    /** The leading characters the lines share, removed from every line: spaces and tabs when omitted, none when empty. */
    @property({ attribute: "trim:margin" }) accessor trimMargin: string | null = null;

    /** Whether long lines wrap. The wrap button toggles it. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor wrap: Wrap = WRAPS.nowrap;
    @state() accessor content = "";

    constructor() {
        super();
        new ReloadOnLanguageController(this);
        new ElementObservers(this).observeHostMutations({ childList: true, characterData: true, subtree: true }, () =>
            this.#readContent(),
        );
    }

    override activatedCallback() {
        super.activatedCallback();
        this.#readContent();
    }

    #readContent() {
        this.content = [...this.childNodes]
            .filter((node) => !(node instanceof Element && node.getAttribute("slot") === "label"))
            .map((node) => node.textContent)
            .join("");
    }

    #resolveTrimCharacters(specific: string | null, general: string | null) {
        const characters = specific ?? general;
        if (characters === null) return "";
        return characters === "" ? null : characters;
    }

    get source() {
        let text = (this.code ?? this.content).replace(/\r\n?/g, "\n");
        const margin = this.#resolveTrimCharacters(this.trimMargin, null);
        if (margin !== null) text = trimMargin(text, margin);
        return trimEnds(
            text,
            this.#resolveTrimCharacters(this.trimStart, this.trim),
            this.#resolveTrimCharacters(this.trimEnd, this.trim),
        );
    }

    // The button toggles itself, so wrapping takes its state from it.
    #syncWrapped(e: Event) {
        this.wrap = (e.currentTarget as KIconButton).toggled ? WRAPS.wrap : WRAPS.nowrap;
    }

    #renderControls(placement: string) {
        const wanted = splitTokens(this.controls);
        if (!Object.values(CODE_CONTROLS).some((c) => wanted.includes(c))) return nothing;
        return html`<div part="controls" class="controls ${placement}">
            ${
                wanted.includes("wrap")
                    ? html`<k-icon-button
                          class="wrap"
                          icon="wrap-text"
                          label="Wrap lines"
                          color="accent"
                          toggleable
                          ?toggled=${this.wrap === WRAPS.wrap}
                          @click=${this.#syncWrapped}
                      ></k-icon-button>`
                    : nothing
            }
            ${wanted.includes("copy") ? html`<k-copy-button .text=${this.source}></k-copy-button>` : nothing}
        </div>`;
    }

    protected override render() {
        const lines = splitLines(highlight(this.source, this.language));
        const labelText = this.labelFilename || this.label;
        const hasLabel = labelText !== "" || this.hasSlotted("label");
        const rows = lines.map((line) => `<span class="line"><span class="text">${line}</span></span>`).join("");
        return html`<div part="box" class="box">
            ${
                hasLabel
                    ? html`<div part="header" class="header">
                          <span part="label" class=${this.labelFilename && !this.hasSlotted("label") ? "label filename" : "label"}
                              ><slot name="label" @slotchange=${() => this.requestUpdate()}>${labelText}</slot></span
                          >${this.#renderControls("in-header")}
                      </div>`
                    : this.#renderControls("in-corner")
            }
            <pre
                part="pre"
                tabindex="0"
                class=${this.lineNumbers ? "numbered" : ""}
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
