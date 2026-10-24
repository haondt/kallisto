import { html } from "lit";
import { customElement, state } from "lit/decorators.js";
import { KallistoElement } from "../../core/base-element.ts";
import { styles } from "./page.styles.ts";

/**
 * Page layout with a header across the top, a sidebar on the left and a scrolling body.
 * Fills its parent's height, so give the parent one. The header bar only shows when slotted.
 *
 * @slot header - top bar
 * @slot sidebar - left column, typically a `<k-sidebar>`
 * @slot - the body
 */
@customElement("k-page")
export class KPage extends KallistoElement {
  static override styles = styles;

  @state() accessor hasHeader = false;

  protected override render() {
    return html`
      <header part="header" ?hidden=${!this.hasHeader}>
        <slot name="header" @slotchange=${this.onHeaderSlotChange}></slot>
      </header>
      <slot name="sidebar"></slot>
      <main part="body"><slot></slot></main>
    `;
  }

  private onHeaderSlotChange(e: Event) {
    this.hasHeader = (e.target as HTMLSlotElement).assignedNodes().length > 0;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "k-page": KPage;
  }
}
