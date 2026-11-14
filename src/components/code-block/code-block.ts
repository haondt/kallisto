import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { highlight } from "../../core/prism/highlight.ts";
import "../copy-button/copy-button.ts";
import "../icon-button/icon-button.ts";
import type { KIconButton } from "../icon-button/icon-button.ts";
import { styles } from "./code-block.styles.ts";
import { dedent, splitLines } from "./lines.ts";

export const CODE_CONTROLS = { copy: "copy", wrap: "wrap" } as const;
export type CodeControl = (typeof CODE_CONTROLS)[keyof typeof CODE_CONTROLS];

/**
 * A highlighted block of code.
 *
 * Markup in the element is parsed as HTML, so escape `<` and `&`, put the code in `<script type="text/plain">`, or use `code`.
 *
 * @csspart box - the block
 * @csspart controls - the row of buttons
 * @csspart pre - the scrolling `pre`
 */
@customElement("k-code-block")
export class KCodeBlock extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor language = "";
    /** The code, instead of the element's content. */
    @property() accessor code: string | null = null;
    @property({ type: Boolean, reflect: true }) accessor lineNumbers = false;
    @property() accessor controls = "";

    /** Whether lines wrap. The wrap button toggles it. */
    @property({ type: Boolean, reflect: true }) accessor wrapped = false;
    @state() accessor content = "";

    #observer = new MutationObserver(() => this.#readContent());

    override connectedCallback() {
        super.connectedCallback();
        this.#readContent();
        this.#observer.observe(this, { childList: true, characterData: true, subtree: true });
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.#observer.disconnect();
    }

    #readContent() {
        this.content = dedent(this.textContent ?? "");
    }

    get source() {
        return this.code === null ? this.content : this.code.replace(/\r\n?/g, "\n").replace(/\n$/, "");
    }

    // The button toggles itself, so wrapping takes its state from it.
    #syncWrapped(e: Event) {
        this.wrapped = (e.currentTarget as KIconButton).toggled;
    }

    #controls() {
        const wanted = this.controls.split(/\s+/);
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
        "k-code-block": KCodeBlock;
    }
}
