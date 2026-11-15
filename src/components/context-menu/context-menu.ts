import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import { KTriggerOffEvent, KTriggerOnEvent, KTriggerToggleEvent } from "../../core/events/common.ts";
import "../menu/menu.ts";
import { styles } from "./context-menu.styles.ts";

/**
 * A `k-menu` that opens at the pointer when its anchor is right-clicked, or given a context-menu key press, in place of the
 * browser's own context menu.
 *
 * @slot - the `k-menu-item`s, and `k-menu-hr`s between them
 * @fires k:before:on - before a right-click on the anchor, or a `k:trigger:on` or `k:trigger:toggle`, opens the menu; cancelable
 * @fires k:after:on - after the menu opened
 * @fires k:before:off - before the anchor, `Escape`, `Tab`, a click outside, a chosen item, a scroll, or a `k:trigger:off` or `k:trigger:toggle` closes the menu; cancelable
 * @fires k:after:off - after the menu closed itself
 */
@customElement("k-context-menu")
export class KContextMenu extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** The element that is right-clicked, or a selector for exactly one element. */
    @property() accessor anchor: Element | string | null = null;

    // The menu is passive when this is, but the browser's menu still gives way to the page's.
    #anchorBinding = new AnchorBinding(this, (anchor, listeners) =>
        listeners.add(anchor, "contextmenu", (e: Event) => e.preventDefault()),
    );

    constructor() {
        super();
        for (const Trigger of [KTriggerOnEvent, KTriggerOffEvent, KTriggerToggleEvent])
            this.addTriggerListener(Trigger.type, () => this.#menu?.dispatchEvent(new Trigger(this)));
    }

    get #menu() {
        return this.renderRoot.querySelector("k-menu");
    }

    // Only the menu's own events: those of slotted content pass through here too.
    #followMenuOpen = (e: Event) => {
        if (e.target !== e.currentTarget) return;
        this.open = e.type === "k:after:on";
    };

    protected override render() {
        return html`<k-menu
            show="contextmenu"
            atpointer
            .anchor=${this.#anchorBinding.element}
            ?open=${this.open}
            ?passive=${this.isPassive}
            @k:after:on=${this.#followMenuOpen}
            @k:after:off=${this.#followMenuOpen}
            ><slot></slot
        ></k-menu>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-context-menu": KContextMenu;
    }
}
