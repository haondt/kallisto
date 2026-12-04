import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { ElementReference } from "../../core/dom/element-reference.ts";
import { EventRelay } from "../../core/events/relay.ts";
import { ON_OFF_TRIGGER_EVENTS } from "../../core/on-off.ts";
import "../menu/menu.ts";
import { styles } from "./context-menu.styles.ts";

@customElement("k-context-menu")
export class KContextMenu extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    @property() accessor anchor: ElementReference | null = null;

    #anchorBinding: AnchorBinding = new AnchorBinding(this, {
        getAnchor: () => this.anchor,
        getAnchorListeners: () => [{ event: "contextmenu", handler: (e: Event) => e.preventDefault() }],
    });

    constructor() {
        super();
        new EventRelay(this, { getRecipient: () => this.#menu, events: ON_OFF_TRIGGER_EVENTS });
    }

    get #menu() {
        return this.renderRoot.querySelector("k-menu");
    }

    #followMenuOpen = this.createDirectEventHandler((e: Event) => {
        this.open = e.type === "k:after:on";
    });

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
