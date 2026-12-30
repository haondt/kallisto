import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "lit/directives/style-map.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { COLORS } from "../../core/colors.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { ElementObservers } from "../../core/observe.ts";
import { STATUS_TEMPLATES } from "../../core/status.ts";
import "../icon/icon.ts";
import "../section/section.ts";
import { styles } from "./card.styles.ts";
import { K_CARD } from "./card.tag.ts";

export const CARD_VARIANTS = { fill: "fill", outline: "outline" } as const;
export type CardVariant = (typeof CARD_VARIANTS)[keyof typeof CARD_VARIANTS];
export const CARD_SPACINGS = { card: "card", panel: "panel", line: "line" } as const;
export type CardSpacing = (typeof CARD_SPACINGS)[keyof typeof CARD_SPACINGS];
export const CARD_COLORS = { ...COLORS, default: "default" } as const;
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
 * A `k-lite-frame` with the `card` template, a color and an optional titled `k-section` inside.
 *
 * @slot - the content
 * @slot label - the header, in place of the `label` attribute
 */
@customElement(K_CARD)
export class KCard extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: CardVariant = "outline";
    /** `outline` colors the border and `fill` the background. Defaults to `default`, or the template's color. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: CardColor | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor template: CardTemplate | null = null;
    @property() accessor label = "";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor spacing: CardSpacing = "card";

    constructor() {
        super();
        new LanguageController(this);
        new ElementObservers(this).observeHostMutations({ childList: true });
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
        const isTitled = !!this.label || !!template || this.hasSlotted("label");
        const content = isTitled
            ? html`<k-section
                  label=${this.label}
                  color=${ifDefined(isDefault ? undefined : color)}
                  flex="column"
                  gap=${this.spacing}
                  >${this.#renderLabelContent(template)}${this.hasDefaultSlotContent() ? html`<slot></slot>` : nothing}</k-section
              >`
            : html`<k-lite-frame flex="column" gap=${this.spacing}><slot></slot></k-lite-frame>`;
        return html`<k-lite-frame part="frame" template="card" spacing=${this.spacing} style=${styleMap(hue)}>
            ${content}
        </k-lite-frame>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CARD]: KCard;
    }
}
