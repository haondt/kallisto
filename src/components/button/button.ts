import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import { styles } from "./button.styles.ts";

@customElement("k-button")
export class KButton extends KallistoElement {
  static override styles = styles;

  @property({ reflect: true }) accessor variant: "default" | "primary" = "default";
  @property({ type: Boolean, reflect: true }) accessor disabled = false;

  protected override render() {
    return html`<button part="button" ?disabled=${this.disabled}><slot></slot></button>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "k-button": KButton;
  }
}
