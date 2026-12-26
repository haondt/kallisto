import { html, nothing, type PropertyValues } from "lit";
import { customElement, state } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { type ElementReference, tryResolveElementReference } from "../../core/dom/element-reference.ts";
import { ElementObservers } from "../../core/observe.ts";
import type { Releasable } from "../../core/releasable.ts";
import { findScrollingAncestors, getVisibleBoxOf } from "../../core/scroll/dom.ts";
import {
    assignMissingIds,
    collectEntries,
    findCurrentIndex,
    getReadingLine,
    TOC_DEFAULT_SELECTOR,
    TOC_LEVEL_ATTRIBUTE,
    type TocEntry,
} from "./entries.ts";
import { TOC_STATES } from "./states.ts";
import { styles } from "./toc.styles.ts";
import { K_TOC } from "./toc.tag.ts";

const SOURCE_ATTRIBUTES = ["label", "variant", "id", TOC_LEVEL_ATTRIBUTE];

/**
 * Links to the headings inside another element, and marks the one being read. It follows the element as its content
 * changes, and gives a heading without an `id` one made from its text.
 *
 * @part label - the text above the list
 * @part link - each link
 */
@customElement(K_TOC)
export class KToc extends KallistoElement {
    static override styles = styles;

    /** The element whose headings to list: a selector for exactly one element. */
    @property() accessor for: ElementReference | null = null;
    /** CSS selector for the elements to list, indented by their level. Without a value it lists `k-section[label]`. */
    @property({ attribute: "headings:flat" }) accessor headingsFlat: string | null = null;
    /** Extended selector for the elements to list, indented by how many of them they sit inside. Without a value it lists `k-section[label]`. */
    @property({ attribute: "headings:nested" }) accessor headingsNested: string | null = null;
    /** Shows above the list. */
    @property() accessor label = "";

    @state() accessor entries: TocEntry[] = [];
    @state() accessor currentIndex = 0;

    #observers = new ElementObservers(this);
    #source: Element | null | undefined;
    #sourceWatch: ReturnType<ElementObservers["observeMutations"]> | null = null;
    #scrollWatches: Releasable[] = [];
    #isStale = true;
    #frame = 0;

    override activatedCallback() {
        super.activatedCallback();
        this.requestUpdate();
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        cancelAnimationFrame(this.#frame);
        this.#frame = 0;
        this.#source = undefined;
        this.#sourceWatch = null;
        this.#scrollWatches = [];
        this.#isStale = true;
    }

    override swapCompletedCallback() {
        super.swapCompletedCallback();
        this.#isStale = true;
        this.requestUpdate();
    }

    protected override willUpdate(changed: PropertyValues<this>) {
        if (changed.has("for") || changed.has("headingsFlat") || changed.has("headingsNested")) this.#isStale = true;
        const source = this.for ? tryResolveElementReference(this, this.for) : null;
        if (source !== this.#source) {
            this.#source = source;
            this.#followSource(source);
            this.#isStale = true;
        }
        if (this.#isStale) this.#readEntries();
    }

    protected override updated(changed: PropertyValues<this>) {
        if (changed.has("entries")) {
            this.#watchScrolling();
            this.#updateCurrent();
        }
    }

    #followSource(source: Element | null) {
        this.#observers.clear();
        this.#sourceWatch = null;
        if (source) {
            this.#sourceWatch = this.#observers.observeMutations(
                source,
                {
                    childList: true,
                    subtree: true,
                    characterData: true,
                    attributes: true,
                    attributeFilter: SOURCE_ATTRIBUTES,
                },
                () => {
                    this.#isStale = true;
                    this.requestUpdate();
                },
            );
            this.#observers.observeSize(source, this.#updateCurrentSoon);
            this.#observers.observeRemoval(source, () => this.requestUpdate());
        } else if (this.for) {
            const reference = this.for;
            this.#observers.observeMutationsUntilResolved(
                this.getRootNode(),
                () => tryResolveElementReference(this, reference),
                () => this.requestUpdate(),
            );
        }
    }

    #readEntries() {
        this.#isStale = false;
        const source = this.#source;
        const flat = this.#resolveSelector(this.headingsFlat);
        const nested = this.#resolveSelector(this.headingsNested);
        const entries = source ? collectEntries(source, flat, nested) : [];
        assignMissingIds(entries.map((entry) => entry.element));
        this.#sourceWatch?.takeRecords();
        this.entries = entries;
        const states = this.elementInternals.states;
        if (entries.length) states?.delete(TOC_STATES.empty);
        else states?.add(TOC_STATES.empty);
    }

    #resolveSelector(attribute: string | null) {
        return attribute === "" ? TOC_DEFAULT_SELECTOR : attribute;
    }

    #watchScrolling() {
        for (const watch of this.#scrollWatches) watch.release();
        this.#scrollWatches = [];
        const first = this.entries[0]?.element;
        if (!first) return;
        const scroller = findScrollingAncestors(first).next().value ?? null;
        this.#scrollWatches.push(this.#observers.observeScroll(window, this.#updateCurrentSoon));
        if (scroller) this.#scrollWatches.push(this.#observers.observeScroll(scroller, this.#updateCurrentSoon));
    }

    #updateCurrentSoon = () => {
        if (this.#frame) return;
        this.#frame = requestAnimationFrame(() => {
            this.#frame = 0;
            this.#updateCurrent();
        });
    };

    #updateCurrent() {
        const first = this.entries[0]?.element;
        if (!first) return;
        const scroller = findScrollingAncestors(first).next().value ?? null;
        const visible = scroller ? getVisibleBoxOf(scroller) : { top: 0, bottom: window.innerHeight };
        const tops = this.entries.map((entry) => entry.element.getBoundingClientRect().top);
        this.currentIndex = findCurrentIndex(tops, getReadingLine(visible));
    }

    protected override render() {
        if (!this.entries.length) return nothing;
        return html`<k-lite-frame flex="column" padding="card" gap="line">
            ${this.label ? html`<div part="label" class="label">${this.label}</div>` : nothing}
            <ul>
                ${this.entries.map(
                    ({ element, text, depth }, index) =>
                        html`<li>
                            <a
                                part="link"
                                href="#${element.id}"
                                style="--_depth: ${depth}"
                                aria-current=${index === this.currentIndex ? "location" : nothing}
                                >${text}</a
                            >
                        </li>`,
                )}
            </ul>
        </k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_TOC]: KToc;
    }
}
