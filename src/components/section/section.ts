import { html, nothing, type PropertyValues } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { COLORS } from "../../core/colors.ts";
import { ContextConsumer, ContextProvider } from "../../core/context.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { DeviceController } from "../../core/responsive/device.ts";
import { K_LITE_FRAME } from "../frame/frame.tag.ts";
import "../icon/icon.ts";
import { findHashTarget, listenForHashChange } from "../../core/location.ts";
import { ElementObservers } from "../../core/observe.ts";
import type { Releasable } from "../../core/releasable.ts";
import { slugify } from "../../core/string.ts";
import { styles } from "./section.styles.ts";
import { K_SECTION } from "./section.tag.ts";
import { SECTION_CONTEXT } from "./section-context.ts";

export const SECTION_COLORS = COLORS;
export type SectionColor = (typeof SECTION_COLORS)[keyof typeof SECTION_COLORS];
export const SECTION_VARIANTS = { subtitle: "subtitle", title: "title", label: "label" } as const;
export type SectionVariant = (typeof SECTION_VARIANTS)[keyof typeof SECTION_VARIANTS];
/** The `k-lite-frame` attributes that the section passes on to its content. */
export const SECTION_FRAME_ATTRIBUTES = ["flex", "grid", "gap", "justify", "align"] as const;
/** Between the segments of a path. Slugs never contain it, so two different paths never make the same id. */
const PATH_SEPARATOR = "_";
const HEADING_LEVELS: Partial<Record<SectionVariant, string>> = { title: "1", subtitle: "2" };

/**
 * A titled block of content. With `collapsible`, the header opens and closes it. With `link`, the header has a link to the section, whose `id` is the one set on it, or one made from its label. With `link:path`, the made id also has the labels of the sections it is inside. Its content is a `k-lite-frame`: the
 * `flex`, `grid`, `gap`, `justify` and `align` attributes go to it.
 *
 * @slot - the content
 * @slot label - the header text, in place of the `label` attribute
 * @fires k:before:toggle - before the section collapses or expands; cancelable
 * @fires k:after:toggle - after the section collapses or expands
 */
@customElement(K_SECTION)
export class KSection extends KallistoElement {
    static override styles = styles;

    @property() accessor label = "";
    @property({ type: Boolean, reflect: true }) accessor collapsible = false;
    @property({ type: Boolean, reflect: true }) accessor collapsed = false;
    @property({ type: Boolean, reflect: true }) accessor indent = false;
    /** `indent`, only on desktop. */
    @property({ type: Boolean, reflect: true, attribute: "indent:desktop" }) accessor indentDesktop = false;
    /** `indent`, only on mobile. */
    @property({ type: Boolean, reflect: true, attribute: "indent:mobile" }) accessor indentMobile = false;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: SectionColor | null = null;
    /** The header's look and role: `title` and `subtitle` are headings (levels 1 and 2), `label` looks like a subtitle but isn't one. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: SectionVariant = "subtitle";
    /** Shows a link to the section in the header. Without an `id` on the section, it gets one made from the label. */
    @property({ type: Boolean, reflect: true }) accessor link = false;
    /** `link`, with the id made from the sections it is inside as well as its own label. */
    @property({ type: Boolean, reflect: true, attribute: "link:path" }) accessor linkPath = false;

    /** The id this section made from its label, so that it can tell it from one set on the section. */
    #generatedId = "";
    #device: DeviceController;
    #sectionContextProvider = new ContextProvider(this, SECTION_CONTEXT);
    #sectionContextConsumer = new ContextConsumer(this, SECTION_CONTEXT);

    constructor() {
        super();
        new LanguageController(this);
        this.#device = new DeviceController(this);
        new ElementObservers(this).observeHostMutations({
            childList: true,
            attributes: true,
            attributeFilter: ["id"],
        });
        new ForwardAttributes(this, {
            target: () => this.renderRoot.querySelector(K_LITE_FRAME),
            names: SECTION_FRAME_ATTRIBUTES,
        });
    }

    #hashChangeListener: Releasable | null = null;

    override activatedCallback() {
        super.activatedCallback();
        this.#hashChangeListener = listenForHashChange(this.#expandForHash);
    }

    override deactivatedCallback() {
        super.deactivatedCallback();
        this.#hashChangeListener?.release();
        this.#hashChangeListener = null;
    }

    protected override firstUpdated(changed: PropertyValues) {
        super.firstUpdated(changed);
        // The sections inside make their ids in their own first update, which runs after this one.
        setTimeout(this.#expandForHash);
    }

    override swapCompletedCallback() {
        super.swapCompletedCallback();
        this.#expandForHash();
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        const parentPath = this.#sectionContextConsumer.value.path;
        const slug = slugify(this.label || this.getSlotted("label")?.textContent || "");
        if (this.link || this.linkPath) this.#generateId(parentPath, slug);
        const segment = this.id && this.id !== this.#generatedId ? this.id : slug;
        this.#publishPath(segment ? [...parentPath, segment] : parentPath);
    }

    #generateId(parentPath: string[], slug: string) {
        if (this.id && this.id !== this.#generatedId) return;
        this.#generatedId = slug ? [...(this.linkPath ? parentPath : []), slug].join(PATH_SEPARATOR) : "";
        if (this.id === this.#generatedId) return;
        if (this.#generatedId) this.id = this.#generatedId;
        else this.removeAttribute("id");
    }

    /** Tells the sections inside, but only when the path changed, so that they don't update for nothing. */
    #publishPath(path: string[]) {
        const currentPath = this.#sectionContextProvider.value.path;
        if (currentPath.length === path.length && currentPath.every((segment, index) => segment === path[index]))
            return;
        this.#sectionContextProvider.publish({ path });
    }

    #toggleCollapsed() {
        if (!this.collapsible) return false;
        const state = this.collapsed ? TOGGLE_STATES.on : TOGGLE_STATES.off;
        if (!this.shouldProceed(new KBeforeToggleEvent(this, state))) return false;
        this.collapsed = state === TOGGLE_STATES.off;
        this.dispatchEvent(new KAfterToggleEvent(this, state));
        return true;
    }

    /** Opens a collapsed section that the URL's hash points at or into, and scrolls to what the hash points at. */
    #expandForHash = async () => {
        if (!this.collapsed) return;
        const target = findHashTarget();
        if (!target || !(target === this || this.contains(target))) return;
        if (!this.#toggleCollapsed()) return;
        await this.updateComplete;
        target.scrollIntoView();
    };

    #header() {
        const hasLabel = !!this.label || !!this.getSlotted("label");
        const level = hasLabel ? HEADING_LEVELS[this.variant] : undefined;
        const label = html`<span
            id="label"
            class="label"
            role=${level ? "heading" : nothing}
            aria-level=${level ?? nothing}
            ><slot name="label" @slotchange=${() => this.requestUpdate()}>${this.label}</slot></span
        >`;
        const toggle = this.collapsible
            ? html`<button
                  class="toggle"
                  type="button"
                  aria-expanded=${this.collapsed ? "false" : "true"}
                  aria-labelledby=${hasLabel ? "label" : nothing}
              >
                  <k-icon name="chevron-down"></k-icon>
              </button>`
            : nothing;
        const link =
            this.link || this.linkPath
                ? html`<a
                  class="link"
                  part="anchor"
                  href=${`#${this.id}`}
                  aria-label=${t(msg("sectionLink"))}
                  @click=${(e: Event) => e.stopPropagation()}
                  ><k-icon name="hash"></k-icon
              ></a>`
                : nothing;
        return html`<div part="header" class="header" ?hidden=${!this.collapsible && !hasLabel} @click=${this.#toggleCollapsed}>${toggle}${label}${link}</div>`;
    }

    protected override render() {
        const hidden = (this.collapsible && this.collapsed) || !this.hasDefaultSlotContent();
        return html`${this.#header()}
            <k-lite-frame part="content" class="content" device=${this.#device.device} ?hidden=${hidden}><slot></slot></k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SECTION]: KSection;
    }
}
