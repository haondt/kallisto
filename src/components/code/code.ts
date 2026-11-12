import { html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { highlight } from "../../core/prism/highlight.ts";
import { styles } from "./code.styles.ts";

/**
 * Highlighted inline code. Markup in the element is parsed as HTML, so escape `<` and `&`, or use `code`.
 *
 * @csspart code - the `code` element
 */
@customElement("k-code")
export class KCode extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor language = "";
    /** The code, instead of the element's content. */
    @property() accessor code: string | null = null;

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
        this.content = this.textContent ?? "";
    }

    protected override render() {
        return html`<code part="code">${unsafeHTML(highlight(this.code ?? this.content, this.language))}</code>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-code": KCode;
    }
}
