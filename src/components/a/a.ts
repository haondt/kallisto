import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import type { Color } from "../../core/colors.ts";
import { styles } from "./a.styles.ts";

export const ANCHOR_VARIANTS = [
    "button:fill",
    "button:ghost",
    "button:outline",
    "button:border",
    "button:borderless",
    "ghost",
    "underline",
    "skeleton",
] as const;
export type AnchorVariant = (typeof ANCHOR_VARIANTS)[number];

/**
 * Styles the `<a>` inside it, as a link or as a button. The page supplies the `<a>`, which stays in the page where
 * routing and htmx can see it, as with `k-form`.
 *
 * The `button:` variants are drawn as buttons. `ghost` is coloured text, `underline` is the same with an underline,
 * and `skeleton` takes the colour of the text around it.
 *
 * @slot - the `<a>`
 */
@customElement("k-a")
export class KA extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true }) accessor variant: AnchorVariant = "ghost";
    @property({ reflect: true }) accessor color: Color = "accent";

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-a": KA;
    }
}
