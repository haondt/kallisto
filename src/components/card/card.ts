import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "lit/directives/style-map.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { COLORS } from "../../core/colors.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { STATUS_TEMPLATES } from "../../core/status.ts";
import "../frame/frame.ts";
import "../icon/icon.ts";
import "../section/section.ts";
import { styles } from "./card.styles.ts";

export const CARD_VARIANTS = { fill: "fill", outline: "outline" } as const;
export type CardVariant = (typeof CARD_VARIANTS)[keyof typeof CARD_VARIANTS];
export const CARD_COLORS = { ...COLORS, default: "default", warning: "warning" } as const;
export type CardColor = (typeof CARD_COLORS)[keyof typeof CARD_COLORS];
export const CARD_TEMPLATES = {
    info: "info",
    attention: "attention",
    success: "success",
    important: "important",
    warning: "warning",
    danger: "danger",
    secret: "secret",
} as const;
export type CardTemplate = (typeof CARD_TEMPLATES)[keyof typeof CARD_TEMPLATES];

/**
 * A `k-frame` with the `card` template, a color and an optional titled `k-section` inside.
 *
 * @slot - the content
 * @slot label - the header, in place of the `label` attribute
 */
@customElement("k-card")
export class KCard extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor variant: CardVariant = "outline";
    /** `outline` colors the border and `fill` the background. Defaults to `default`, or the template's color. */
    @property({ reflect: true }) accessor color: CardColor | null = null;
    @property({ reflect: true }) accessor template: CardTemplate | null = null;
    @property() accessor label = "";

    #observer = new MutationObserver(() => this.requestUpdate());

    constructor() {
        super();
        new LanguageController(this);
    }

    override connectedCallback() {
        super.connectedCallback();
        this.#observer.observe(this, { childList: true });
    }

    override disconnectedCallback() {
        super.disconnectedCallback();
        this.#observer.disconnect();
    }

    #renderLabelContent(template: (typeof STATUS_TEMPLATES)[CardTemplate] | undefined) {
        // A slot in the section's label slot would count as a label even when it is empty.
        if (this.hasSlotted("label")) return html`<slot name="label" slot="label"></slot>`;
        if (this.label || !template) return nothing;
        return html`<span slot="label" class="template-label"
            ><k-icon name=${template.icon}></k-icon>${template.label()}</span
        >`;
    }

    protected override render() {
        const template = this.template === null ? undefined : STATUS_TEMPLATES[this.template];
        const color = this.color ?? template?.color ?? CARD_COLORS.default;
        const isDefault = color === CARD_COLORS.default;
        // The color tokens are named like the colors.
        const hue = isDefault
            ? {}
            : { "--_card-color": `var(--k-color-${color})`, "--_card-fg": "var(--k-color-background)" };
        return html`<k-frame part="frame" template="card" style=${styleMap(hue)}>
            <k-section
                label=${this.label}
                color=${ifDefined(isDefault ? undefined : color)}
                flex="column"
                gap="card"
                >${this.#renderLabelContent(template)}<slot></slot
            ></k-section>
        </k-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-card": KCard;
    }
}
