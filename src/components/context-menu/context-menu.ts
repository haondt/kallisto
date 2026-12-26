import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { ElementReference } from "../../core/dom/element-reference.ts";
import { KAfterOnEvent } from "../../core/events/common.ts";
import { ProxyEvents } from "../../core/events/proxy.ts";
import { ON_OFF_AFTER_EVENTS, ON_OFF_BEFORE_EVENTS, ON_OFF_TRIGGER_EVENTS } from "../../core/on-off.ts";
import { K_MENU } from "../menu/menu.tag.ts";
import "../menu/menu.ts";
import { styles } from "./context-menu.styles.ts";
import { K_CONTEXT_MENU } from "./context-menu.tag.ts";

@customElement(K_CONTEXT_MENU)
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
        new ProxyEvents(this, {
            getSource: () => this.#menu,
            trigger: { events: ON_OFF_TRIGGER_EVENTS },
            before: { events: ON_OFF_BEFORE_EVENTS },
            after: {
                events: ON_OFF_AFTER_EVENTS,
                beforeSend: (copy) => {
                    this.open = copy.type === KAfterOnEvent.type;
                },
            },
        });
    }

    get #menu() {
        return this.renderRoot.querySelector(K_MENU);
    }

    protected override render() {
        return html`<k-menu
            show="contextmenu"
            atpointer
            .anchor=${this.#anchorBinding.element}
            ?open=${this.open}
            ?data-k-passive=${this.isPassive}
            ><slot></slot
        ></k-menu>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_CONTEXT_MENU]: KContextMenu;
    }
}
