import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { AnchorBinding } from "../../core/anchor.ts";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { ElementReference } from "../../core/dom/element-reference.ts";
import { KAfterSelectEvent, type KBeforeOffEvent, TOGGLE_STATES } from "../../core/events/common.ts";
import { resolveEventTypes } from "../../core/events/resolve.ts";
import { OnOffStateController } from "../../core/on-off.ts";
import type { AnchorPoint } from "../../core/placement/measure.ts";
import { type Align, FITS, OVERFLOWS, type Placement } from "../../core/placement/place.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import { K_MENU_ITEM } from "../menu-item/menu-item.tag.ts";
import "../popover/popover.ts";
import { KMenuItem } from "../menu-item/menu-item.ts";
import { styles } from "./menu.styles.ts";
import { K_MENU } from "./menu.tag.ts";

/** The reasons a menu closes that return focus to its anchor. */
export const MENU_CLOSE_REASONS = { escape: "escape", select: "select" } as const;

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
 * @fires k:before:on - before the menu opens; cancelable
 * @fires k:after:on - after the menu opened
 * @fires k:before:off - before the menu closes; cancelable
 * @fires k:after:off - after the menu closed itself
 */
@customElement(K_MENU)
export class KMenu extends KallistoElement {
    static override styles = styles;

    @property({ type: Boolean, reflect: true }) accessor open = false;
    /** The element that opens the menu, or a selector for exactly one element. The element in its `anchor` slot takes its place. */
    @property() accessor anchor: ElementReference | null = null;
    @property({ reflect: true, emptyMeansOmitted: true }) accessor placement: Placement = "bottom";
    @property({ reflect: true, emptyMeansOmitted: true }) accessor align: Align = "start";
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

    #pointer: AnchorPoint | null = null;
    #isAtPointer = false;

    #onOff = new OnOffStateController(this, {
        isOn: () => this.open,
        setOn: (isOn) => (this.open = isOn),
        afterTurn: (hadChange, requestedState, reason) => {
            const hasRefocusReason = reason === MENU_CLOSE_REASONS.escape || reason === MENU_CLOSE_REASONS.select;
            if (hadChange && requestedState === TOGGLE_STATES.off && hasRefocusReason) this.#anchor?.focus();
        },
    });

    #anchorBinding = new AnchorBinding(this, {
        getAnchor: () => this.anchor,
        getAnchorListeners: () => [
            ...resolveEventTypes(this.show).map((event) => ({ event, handler: this.#turnOnForEvent })),
            ...resolveEventTypes(this.hide).map((event) => ({ event, handler: this.#turnOffForEvent })),
            ...resolveEventTypes(this.toggle).map((event) => ({ event, handler: this.#toggleForEvent })),
            { event: "keydown", handler: this.#keyboardNavigationHandler as EventListener },
        ],
    });

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open,
            () => this.#onOff.turnOff(),
            () => this.#anchor,
        );
        this.addEventListener("keydown", this.#keyboardNavigationOutsideAnchorHandler);
        this.addEventListener(KAfterSelectEvent.type, this.#closeOnItemSelectHandler);
        this.addEventListener("pointerover", this.#focusHoveredItem);
    }

    get #anchor() {
        return this.#anchorBinding.element as HTMLElement | null;
    }

    // The items come through the slot, so a wrapper that slots its own items into this menu still has them found.
    get #items() {
        const slot = this.renderRoot.querySelector<HTMLSlotElement>("slot:not([name])");
        return (slot?.assignedElements({ flatten: true }) ?? []).flatMap((element) =>
            element instanceof KMenuItem ? [element] : [...element.querySelectorAll<KMenuItem>(K_MENU_ITEM)],
        );
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        if (changed.has("show") || changed.has("hide") || changed.has("toggle")) this.#anchorBinding.rebind();
        if (changed.get("open") === true && !this.open) this.#isAtPointer = false;
    }

    protected override updated() {
        const anchor = this.#anchor;
        anchor?.setAttribute("aria-haspopup", "menu");
        anchor?.setAttribute("aria-expanded", String(this.open));
    }

    // An event with no pointer position, such as a keyboard click, opens the menu beside the anchor.
    #turnOnForEvent = (e: Event) => {
        const hasPointer = e instanceof MouseEvent && (e.clientX !== 0 || e.clientY !== 0);
        this.#isAtPointer = this.atpointer && hasPointer;
        if (this.#isAtPointer) {
            this.#pointer = { x: (e as MouseEvent).clientX, y: (e as MouseEvent).clientY };
        }
        this.requestUpdate();
        this.#onOff.turnOn();
    };

    #turnOffForEvent = () => this.#onOff.turnOff();

    #toggleForEvent = (e: Event) => {
        if (this.open) this.#turnOffForEvent();
        else this.#turnOnForEvent(e);
    };

    // Only an item reporting itself is a choice of this menu.
    #closeOnItemSelectHandler = (e: KAfterSelectEvent) => {
        if (e.target === e.detail.item && e.target instanceof KMenuItem) this.#onOff.turnOff(MENU_CLOSE_REASONS.select);
    };

    // The popover is passive, so it only asks to close on a scroll, and the menu answers.
    #closeOnScrollHandler = this.createDirectEventConsumer((e: KBeforeOffEvent) =>
        this.#onOff.turnOff(e.detail.reason),
    );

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
            return this.#onOff.turnOff(MENU_CLOSE_REASONS.escape);
        }
        if (e.key === "Tab") return this.#onOff.turnOff();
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
        return html`<slot name="anchor"></slot>
            <k-popover
                .anchor=${this.#anchor}
                .anchorpoint=${this.#isAtPointer ? this.#pointer : null}
                ?open=${this.open}
                closeonscroll
                data-k-passive
                @k:before:off=${this.#closeOnScrollHandler}
                placement=${this.placement}
                align=${this.align}
                fit=${this.#isAtPointer ? nothing : flipFit}
                fit:window:x=${this.#isAtPointer ? FITS.shift : nothing}
                fit:window:y=${this.#isAtPointer ? flipFit : nothing}
                overflow=${OVERFLOWS.spill}
            >
                <k-lite-frame part="menu" role="menu" border="control"><slot></slot></k-lite-frame>
            </k-popover>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_MENU]: KMenu;
    }
}
