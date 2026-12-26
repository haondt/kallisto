import { html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Wrap } from "../../core/layout.ts";
import { ElementObservers } from "../../core/observe.ts";
import { highlight } from "../../core/prism/highlight.ts";
import { ReloadOnLanguageController } from "../../core/prism/reload-on-language.ts";
import "./default-languages.ts";
import { styles } from "./code.styles.ts";
import { K_CODE } from "./code.tag.ts";

/**
 * Highlighted inline code. Markup in the element is parsed as HTML, so escape `<` and `&`, or use `code`.
 *
 * @csspart code - the `code` element
 */
@customElement(K_CODE)
export class KCode extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor language = "";
    /** `nowrap` keeps the code on one line. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor wrap: Wrap = "nowrap";
    /** The code, instead of the element's content. */
    @property() accessor code: string | null = null;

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
        this.content = this.textContent ?? "";
    }

    protected override render() {
        return html`<code part="code">${unsafeHTML(highlight(this.code ?? this.content, this.language))}</code>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CODE]: KCode;
    }
}
