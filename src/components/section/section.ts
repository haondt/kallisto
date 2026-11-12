import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { COLORS } from "../../core/colors.ts";
import { KAfterToggleEvent, KBeforeToggleEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import "../frame/frame.ts";
import "../icon/icon.ts";
import { styles } from "./section.styles.ts";

export const SECTION_COLORS = { ...COLORS, warning: "warning" } as const;
export type SectionColor = (typeof SECTION_COLORS)[keyof typeof SECTION_COLORS];
export const SECTION_VARIANTS = { subtitle: "subtitle", title: "title", label: "label" } as const;
export type SectionVariant = (typeof SECTION_VARIANTS)[keyof typeof SECTION_VARIANTS];
/** The `k-frame` attributes that the section passes on to its content. */
export const SECTION_FRAME_ATTRIBUTES = ["flex", "grid", "gap", "justify", "align"] as const;
const HEADING_LEVELS: Partial<Record<SectionVariant, string>> = { title: "1", subtitle: "2" };

/**
 * A titled block of content. With `collapsible`, the header opens and closes it. Its content is a `k-frame`: the
 * `flex`, `grid`, `gap`, `justify` and `align` attributes go to it.
 *
 * @slot - the content
 * @slot label - the header text, in place of the `label` attribute
 * @fires k:before:toggle - before the header click collapses or expands the section; cancelable
 * @fires k:after:toggle - after the header click collapsed or expanded the section
 */
@customElement("k-section")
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
    @property({ reflect: true }) accessor color: SectionColor | null = null;
    /** The header's look and role: `title` and `subtitle` are headings (levels 1 and 2), `label` looks like a subtitle but isn't one. */
    @property({ reflect: true }) accessor variant: SectionVariant = "subtitle";

    constructor() {
        super();
        new ForwardAttributes(this, {
            target: () => this.renderRoot.querySelector("k-frame"),
            names: SECTION_FRAME_ATTRIBUTES,
        });
    }

    #toggleCollapsed() {
        if (!this.collapsible) return;
        const state = this.collapsed ? TOGGLE_STATES.on : TOGGLE_STATES.off;
        if (!this.shouldProceed(new KBeforeToggleEvent(state))) return;
        this.collapsed = state === TOGGLE_STATES.off;
        this.dispatchEvent(new KAfterToggleEvent(state));
    }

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
        return html`<div part="header" class="header" ?hidden=${!this.collapsible && !hasLabel} @click=${this.#toggleCollapsed}>${toggle}${label}</div>`;
    }

    protected override render() {
        const hidden = this.collapsible && this.collapsed;
        return html`${this.#header()}
            <k-frame part="content" class="content" ?hidden=${hidden}><slot></slot></k-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-section": KSection;
    }
}
