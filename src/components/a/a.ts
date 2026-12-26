import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { styles } from "./a.styles.ts";
import { K_A } from "./a.tag.ts";

export const ANCHOR_VARIANTS = {
    buttonFill: "button:fill",
    buttonGhost: "button:ghost",
    buttonOutline: "button:outline",
    buttonBorder: "button:border",
    buttonBorderless: "button:borderless",
    ghost: "ghost",
    underline: "underline",
    plain: "plain",
} as const;
export type AnchorVariant = (typeof ANCHOR_VARIANTS)[keyof typeof ANCHOR_VARIANTS];

/**
 * Styles the `<a>` inside it, as a link or as a button. The page supplies the `<a>`, which stays in the page where
 * routing and htmx can see it, as with `k-form`.
 *
 * The `button:` variants are drawn as buttons. `ghost` is coloured text, `underline` is the same with an underline,
 * and `plain` takes the colour of the text around it.
 *
 * @slot - the `<a>`
 */
@customElement(K_A)
export class KA extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor variant: AnchorVariant = "ghost";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color = "accent";

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_A]: KA;
    }
}
