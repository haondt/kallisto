import { html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { KAfterSelectEvent, KBeforeSelectEvent, type SelectState } from "../../core/events/common.ts";
import { DismissOnOutsidePress } from "../../core/outside-press.ts";
import type { Align, Placement } from "../../core/placement.ts";
import "../frame/frame.ts";
import "../popover/popover.ts";
import { KMenuItem } from "../menu-item/menu-item.ts";
import { styles } from "./menu.styles.ts";

/**
 * A button's menu: the `trigger` element opens a list of `k-menu-item`s beside it. Nothing is focused when it opens; hovering an item or the arrow keys
 * move the highlight through them, and `Escape`, a click outside or choosing an item closes it.
 *
 * Choosing an item fires `k:before:select`, then `k:after:select` once the menu has made the change, and closes the menu.
 * A `toggleable` item toggles its `active` too, which a check shows.
 *
 * @slot trigger - the element that opens the menu
 * @slot - the `k-menu-item`s, and `k-menu-hr`s between them
 * @fires k:before:select - before choosing an item toggles it and closes the menu; cancelable
 * @fires k:after:select - after choosing an item toggled it and the menu closed
 */
@customElement("k-menu")
export class KMenu extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    @property({ reflect: true }) accessor placement: Placement = "bottom";
    @property({ reflect: true }) accessor align: Align = "start";

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open,
            () => this.#close(false),
        );
        this.addEventListener("keydown", this.#onKey);
        this.addEventListener("click", this.#onClick);
        this.addEventListener("pointerover", this.#onHover);
    }

    get #trigger() {
        return this.getSlotted<HTMLElement>("trigger");
    }

    get #items() {
        return [...this.querySelectorAll<KMenuItem>("k-menu-item")];
    }

    protected override updated() {
        const trigger = this.#trigger;
        trigger?.setAttribute("aria-haspopup", "menu");
        trigger?.setAttribute("aria-expanded", String(this.open));
    }

    #choose(item: KMenuItem) {
        const desiredState: SelectState = item.toggleable && !item.active ? "active" : "inactive";
        if (!this.shouldProceed(new KBeforeSelectEvent(item, desiredState))) return;
        if (item.toggleable) item.active = desiredState === "active";
        this.dispatchEvent(new KAfterSelectEvent(item, desiredState));
        this.#close(true);
    }

    #close(refocus: boolean) {
        this.open = false;
        if (refocus) (this.#trigger as HTMLElement | null)?.focus();
    }

    #onClick = (e: Event) => {
        const path = e.composedPath();
        const item = path.find((n): n is KMenuItem => n instanceof KMenuItem);
        if (item) this.#choose(item);
        else if (this.#trigger && path.includes(this.#trigger)) this.open = !this.open;
    };

    // Hovering an item makes it the current one, so the pointer and the arrow keys share one highlight.
    #onHover = (e: Event) => {
        if (!this.open) return;
        const item = e.composedPath().find((n): n is KMenuItem => n instanceof KMenuItem);
        if (item && item !== document.activeElement) item.focus();
    };

    #onKey = (e: KeyboardEvent) => {
        if (!this.open) return;
        if (e.key === "Escape") {
            e.stopPropagation();
            return this.#close(true);
        }
        if (e.key === "Tab") return this.#close(false);
        const items = this.#items;
        const current = items.indexOf(document.activeElement as KMenuItem);
        const next = {
            ArrowDown: current + 1,
            ArrowUp: current < 0 ? items.length - 1 : current - 1,
            Home: 0,
            End: items.length - 1,
        }[e.key];
        if (next === undefined || !items.length) return;
        e.preventDefault();
        items[(next + items.length) % items.length]!.focus();
    };

    protected override render() {
        return html`<slot name="trigger" @slotchange=${() => this.requestUpdate()}></slot>
            <k-popover .anchor=${this.#trigger} ?open=${this.open} placement=${this.placement} align=${this.align}>
                <k-frame part="menu" role="menu" border="control"><slot></slot></k-frame>
            </k-popover>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-menu": KMenu;
    }
}
