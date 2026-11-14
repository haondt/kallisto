import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { findAnchor } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import {
    KAfterOffEvent,
    KAfterOnEvent,
    KAfterSelectEvent,
    KBeforeOffEvent,
    KBeforeOnEvent,
    KTriggerOffEvent,
    KTriggerOnEvent,
    KTriggerToggleEvent,
} from "../../core/events/common.ts";
import { EventListeners } from "../../core/listeners.ts";
import { type Align, FITS, OVERFLOWS, type Placement } from "../../core/placement.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import "../frame/frame.ts";
import "../popover/popover.ts";
import { KMenuItem } from "../menu-item/menu-item.ts";
import { styles } from "./menu.styles.ts";

/**
 * A list of `k-menu-item`s that opens beside its anchor, or at the pointer, when an event named in `show` or `toggle`
 * reaches the anchor. Nothing is focused when it opens; hovering an item or the arrow keys move the highlight through
 * them, and `Escape`, a click outside or choosing an item closes it.
 *
 * Choosing an item closes the menu once the item has fired `k:after:select`. A `toggleable` item toggles its `active`
 * too, which a check shows.
 *
 * @slot anchor - the element that opens the menu
 * @slot - the `k-menu-item`s, and `k-menu-hr`s between them
 * @fires k:before:on - before an event on the anchor, or a `k:trigger:on` or `k:trigger:toggle`, opens the menu; cancelable
 * @fires k:after:on - after the menu opened
 * @fires k:before:off - before an event on the anchor, `Escape`, `Tab`, a click outside, a chosen item, a scroll, or a `k:trigger:off` or `k:trigger:toggle` closes the menu; cancelable
 * @fires k:after:off - after the menu closed itself
 */
@customElement("k-menu")
export class KMenu extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** The element that opens the menu, or a selector for exactly one element. Without one, it uses the element in its `anchor` slot. */
    @property() accessor anchor: Element | string | null = null;
    @property({ reflect: true }) accessor placement: Placement = "bottom";
    @property({ reflect: true }) accessor align: Align = "start";
    /** Keeps the menu on its side of the anchor when its scroll container would cover it, instead of moving it to the opposite side. */
    @property({ type: Boolean, reflect: true }) accessor noflip = false;
    /** Space-separated events on the anchor that open the menu. */
    @property() accessor show = "";
    /** Space-separated events on the anchor that close the menu. */
    @property() accessor hide = "";
    /** Space-separated events on the anchor that open the menu when it is closed and close it when it is open. */
    @property() accessor toggle = "";
    /** Opens the menu at the pointer position of the event that showed it, in place of beside the anchor. */
    @property({ type: Boolean, reflect: true }) accessor atpointer = false;

    // A zero-size point that the popover anchors to while the menu is open at the pointer. Each event gets a new one,
    // because the popover only repositions when its anchor changes.
    #pointerAnchor = document.createElement("span");
    #isAtPointer = false;

    #anchorListeners = new EventListeners(this);
    #boundAnchor: Element | null = null;

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open,
            () => this.#turnOff({ refocus: false }),
            () => this.#anchor,
        );
        this.addEventListener("keydown", this.#keyboardNavigationOutsideAnchorHandler);
        this.addEventListener(KAfterSelectEvent.type, this.#closeOnItemSelectHandler);
        this.addEventListener("pointerover", this.#focusHoveredItem);
        this.addTriggerListener(KTriggerOnEvent.type, this.#turnOnBesideAnchor);
        this.addTriggerListener(KTriggerOffEvent.type, this.#turnOffForEvent);
        this.addTriggerListener(KTriggerToggleEvent.type, () =>
            this.open ? this.#turnOffForEvent() : this.#turnOnBesideAnchor(),
        );
    }

    get #anchor() {
        return findAnchor(this) as HTMLElement | null;
    }

    // The items come through the slot, so a wrapper that slots its own items into this menu still has them found.
    get #items() {
        const slot = this.renderRoot.querySelector<HTMLSlotElement>("slot:not([name])");
        return (slot?.assignedElements({ flatten: true }) ?? []).flatMap((element) =>
            element instanceof KMenuItem ? [element] : [...element.querySelectorAll<KMenuItem>("k-menu-item")],
        );
    }

    // The anchor can be replaced by a swap that doesn't touch this element.
    override swapCompletedCallback() {
        super.swapCompletedCallback();
        this.requestUpdate();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        const anchor = this.#anchor;
        anchor?.setAttribute("aria-haspopup", "menu");
        anchor?.setAttribute("aria-expanded", String(this.open));
        const rebind = changed.has("show") || changed.has("hide") || changed.has("toggle");
        if (anchor !== this.#boundAnchor || rebind) this.#bindToAnchor(anchor);
    }

    #bindToAnchor(anchor: HTMLElement | null) {
        this.#anchorListeners.clear();
        this.#boundAnchor = anchor;
        if (!anchor) return;
        for (const name of this.show.split(/\s+/).filter(Boolean))
            this.#anchorListeners.add(anchor, name, this.#turnOnForEvent);
        for (const name of this.hide.split(/\s+/).filter(Boolean))
            this.#anchorListeners.add(anchor, name, this.#turnOffForEvent);
        for (const name of this.toggle.split(/\s+/).filter(Boolean))
            this.#anchorListeners.add(anchor, name, this.#toggleForEvent);
        this.#anchorListeners.add(anchor, "keydown", this.#keyboardNavigationHandler as EventListener);
    }

    #turnOn() {
        if (this.open || !this.shouldProceed(new KBeforeOnEvent(this))) return;
        this.open = true;
        this.dispatchEvent(new KAfterOnEvent(this));
    }

    #turnOff({ refocus, reason = null }: { refocus: boolean; reason?: string | null }) {
        if (!this.open || !this.shouldProceed(new KBeforeOffEvent(this, reason))) return;
        this.open = false;
        if (refocus) this.#anchor?.focus();
        this.dispatchEvent(new KAfterOffEvent(this, reason));
    }

    // An event with no pointer position, such as a keyboard click, opens the menu beside the anchor.
    #turnOnForEvent = (e: Event) => {
        const hasPointer = e instanceof MouseEvent && (e.clientX !== 0 || e.clientY !== 0);
        this.#isAtPointer = this.atpointer && hasPointer;
        if (this.#isAtPointer) {
            this.#pointerAnchor = Object.assign(document.createElement("span"), { className: "pointer" });
            this.#pointerAnchor.style.left = `${(e as MouseEvent).clientX}px`;
            this.#pointerAnchor.style.top = `${(e as MouseEvent).clientY}px`;
        }
        this.requestUpdate();
        this.#turnOn();
    };

    #turnOnBesideAnchor = () => {
        this.#isAtPointer = false;
        this.requestUpdate();
        this.#turnOn();
    };

    #turnOffForEvent = () => this.#turnOff({ refocus: false });

    #toggleForEvent = (e: Event) => {
        if (this.open) this.#turnOffForEvent();
        else this.#turnOnForEvent(e);
    };

    // Only an item reporting itself is a choice of this menu.
    #closeOnItemSelectHandler = (e: KAfterSelectEvent) => {
        if (e.target === e.detail.item && e.target instanceof KMenuItem) this.#turnOff({ refocus: true });
    };

    // The popover is passive, so it only asks to close on a scroll, and the menu answers. Stopped here so listeners see
    // the menu's own event and not the popover's. An event from
    // something slotted into the popover passes through here too, and isn't this menu's to act on.
    #closeOnScrollHandler = (e: KBeforeOffEvent) => {
        if (e.target !== e.currentTarget) return;
        e.stopPropagation();
        this.#turnOff({ refocus: false, reason: e.detail.reason });
    };

    // Hovering an item makes it the current one, so the pointer and the arrow keys share one highlight.
    #focusHoveredItem = (e: Event) => {
        if (!this.open) return;
        const item = e.composedPath().find((n): n is KMenuItem => n instanceof KMenuItem);
        if (item && item !== document.activeElement) item.focus();
    };

    // An anchor inside the menu has its own keydown listener.
    #keyboardNavigationOutsideAnchorHandler = (e: KeyboardEvent) => {
        const anchor = this.#anchor;
        if (anchor && e.composedPath().includes(anchor)) return;
        this.#keyboardNavigationHandler(e);
    };

    #keyboardNavigationHandler = (e: KeyboardEvent) => {
        if (!this.open) return;
        if (e.key === "Escape") {
            e.stopPropagation();
            return this.#turnOff({ refocus: true });
        }
        if (e.key === "Tab") return this.#turnOff({ refocus: false });
        const items = this.#items;
        const currentIndex = items.indexOf(document.activeElement as KMenuItem);
        const nextIndex = {
            ArrowDown: currentIndex + 1,
            ArrowUp: currentIndex < 0 ? items.length - 1 : currentIndex - 1,
            Home: 0,
            End: items.length - 1,
        }[e.key];
        if (nextIndex === undefined || !items.length) return;
        e.preventDefault();
        items[(nextIndex + items.length) % items.length]!.focus();
    };

    protected override render() {
        const flipFit = this.noflip ? FITS.none : FITS.flip;
        return html`<slot name="anchor" @slotchange=${() => this.requestUpdate()}></slot>${this.#pointerAnchor}
            <k-popover
                .anchor=${this.#isAtPointer ? this.#pointerAnchor : this.#anchor}
                ?open=${this.open}
                closeonscroll
                passive
                @k:before:off=${this.#closeOnScrollHandler}
                placement=${this.placement}
                align=${this.align}
                fit=${this.#isAtPointer ? nothing : flipFit}
                fit:window:x=${this.#isAtPointer ? FITS.shift : nothing}
                fit:window:y=${this.#isAtPointer ? flipFit : nothing}
                overflow=${OVERFLOWS.spill}
            >
                <k-frame part="menu" role="menu" border="control"><slot></slot></k-frame>
            </k-popover>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-menu": KMenu;
    }
}
