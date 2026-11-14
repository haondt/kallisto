import { ContextProvider } from "@lit/context";
import { html, nothing } from "lit";
import { customElement, state } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import { KSearchEvent } from "../../core/events/common.ts";
import { bindAriaToContext } from "../../core/form/bind.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { CONTROL_CONTEXT } from "../../core/form/control-context.ts";
import { missingProblem } from "../../core/form/validity.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { DismissOnOutsidePress } from "../../core/pointer.ts";
import "../frame/frame.ts";
import "../icon/icon.ts";
import "../popover/popover.ts";
import "../text-control/text-control.ts";
import type { KTextControl } from "../text-control/text-control.ts";
import { styles } from "./select-control.styles.ts";

type Choice = { value: string; text: string };
type Option = Choice & { disabled: boolean };

const CONTROL_ID = "control";
const LIST_ID = "list";

function getOptionId(index: number) {
    return `option-${index}`;
}

/**
 * A dropdown of `<option>`s, that takes part in its form (see `KallistoFormControl`). Nothing is chosen until the user
 * picks. It shows its own trigger and list; a label, description and error come from a `k-field` around it.
 *
 * The choices are kept apart from the options, so they survive the page replacing the options.
 *
 * @slot - the `<option>`s
 * @fires input - when the choice changes, before `change`
 * @fires change - when the choice changes
 * @fires k:search - when the search box opens or changes, with the `query`. Cancel it to supply the options yourself;
 *   otherwise they are filtered by what is typed.
 * @csspart trigger - the button that opens the list
 * @csspart list - the list of options
 */
@customElement("k-select-control")
export class KSelectControl extends KallistoFormControl implements Htmx4FormElement {
    static override styles = styles;

    /** Any number of options can be chosen. The trigger shows how many, and each is submitted as an entry under `name`. */
    @property({ type: Boolean, reflect: true }) accessor multiple = false;
    /** The list has a search box that filters it, and `k:search` fires so the page can supply the options. */
    @property({ type: Boolean, reflect: true }) accessor searchable = false;
    /** Shown while nothing is chosen. */
    @property() accessor placeholder = "";

    @state() accessor options: Option[] = [];
    @state() accessor selected: Choice[] = [];
    @state() accessor open = false;
    @state() accessor query = "";
    @state() accessor activeIndex = -1;

    #optionsObserver?: MutationObserver;

    // Set when `k:search` was cancelled: the page supplies the options, so they are not filtered here.
    #consumerWillModifyOptionsAccordingToSearch = false;
    // Space picks on keydown, and the button would then click on keyup and toggle the list again, so that keyup is cancelled.
    #swallowSpace = false;

    /** The chosen value, or an empty string. With `multiple`, every chosen value in an array, which htmx 4 sends one by one. */
    get value(): string | string[] {
        return this.multiple ? this.values : (this.selected[0]?.value ?? "");
    }

    /** Every chosen value. */
    get values() {
        return this.selected.map((c) => c.value);
    }

    // The search box is a control of its own, so it would take the field's label. It is named for what it does instead.
    #searchField = new ContextProvider(this, {
        context: CONTROL_CONTEXT,
        initialValue: { label: t(msg("selectSearch")), description: "", seamless: false },
    });

    constructor() {
        super();
        new DismissOnOutsidePress(
            this,
            () => this.open,
            () => this.#closeList(false),
        );
        bindAriaToContext(this, () => this.anchorElement);
        this.addEventListener("keydown", this.#keyboardNavigationHandler);
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        const label = t(msg("selectSearch"));
        if (label !== this.#searchField.value.label)
            this.#searchField.setValue({ label, description: "", seamless: false });
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector<HTMLElement>(`#${CONTROL_ID}`);
    }

    protected check() {
        return this.required && !this.selected.length ? [missingProblem("valueMissingSelect")] : [];
    }

    protected get formValue() {
        if (!this.multiple) return this.selected[0]?.value ?? null;
        const data = new FormData();
        if (this.name) for (const choice of this.selected) data.append(this.name, choice.value);
        return data;
    }

    override connectedCallback() {
        super.connectedCallback();
        this.#readOptions();
        this.#optionsObserver ??= new MutationObserver(() => this.#readOptions());
        this.#optionsObserver.observe(this, {
            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,
            attributeFilter: ["value", "disabled", "selected"],
        });
    }

    override disconnectedCallback() {
        this.#optionsObserver?.disconnect();
        super.disconnectedCallback();
    }

    get #optionElements() {
        return [...this.querySelectorAll<HTMLOptionElement>(":scope > option")];
    }

    // What the `selected` attributes choose: the last for one choice, all for `multiple`.
    #readSelectedAttributes(): Choice[] {
        const chosen = this.#optionElements.filter((o) => o.hasAttribute("selected"));
        return (this.multiple ? chosen : chosen.slice(-1)).map((o) => ({ value: o.value, text: o.text.trim() }));
    }

    #readOptions() {
        this.options = this.#optionElements.map((o) => ({ value: o.value, text: o.text.trim(), disabled: o.disabled }));
        if (this.touched) return;
        // Options that don't say anything, such as search results the page supplies, keep the current choice.
        const chosen = this.#readSelectedAttributes();
        if (chosen.length) this.selected = chosen;
    }

    protected resetValue() {
        this.selected = this.#readSelectedAttributes();
    }

    get #matchingOptions() {
        const query = this.query.trim().toLowerCase();
        return query && !this.#consumerWillModifyOptionsAccordingToSearch
            ? this.options.filter((o) => o.text.toLowerCase().includes(query))
            : this.options;
    }

    #applyQuery(query: string) {
        this.query = query;
        this.activeIndex = 0;
        this.#consumerWillModifyOptionsAccordingToSearch = !this.shouldProceed(new KSearchEvent(this, query));
    }

    #openList() {
        if (this.disabled || this.open) return;
        this.open = true;
        this.query = "";
        this.#consumerWillModifyOptionsAccordingToSearch = false;
        if (this.searchable) this.#applyQuery("");
        this.activeIndex = Math.max(
            0,
            this.#matchingOptions.findIndex((o) => this.selected.some((c) => c.value === o.value)),
        );
    }

    #closeList(refocus: boolean) {
        if (!this.open) return;
        this.open = false;
        if (refocus) this.anchorElement?.focus();
    }

    #toggleList() {
        if (this.open) this.#closeList(false);
        else this.#openList();
    }

    // Like a native select: `input`, then `change`.
    #emitChoice() {
        this.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
        this.emitChange();
    }

    #pickOption(option: Option | undefined) {
        if (!option || option.disabled) return;
        const choice = { value: option.value, text: option.text };
        if (!this.multiple) {
            this.selected = [choice];
            this.#closeList(true);
        } else if (this.selected.some((c) => c.value === choice.value)) {
            this.selected = this.selected.filter((c) => c.value !== choice.value);
        } else {
            this.selected = [...this.selected, choice];
        }
        this.#emitChoice();
    }

    // The index of the next enabled option from `from`, stepping by `dir` and wrapping; -1 if there is none.
    #findNextEnabledIndex(list: Option[], from: number, dir: 1 | -1) {
        for (let n = 1; n <= list.length; n++) {
            const i = (((from + dir * n) % list.length) + list.length) % list.length;
            if (!list[i]!.disabled) return i;
        }
        return -1;
    }

    #keyboardNavigationHandler = (e: KeyboardEvent) => {
        if (this.disabled) return;
        if (!this.open) {
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                this.#openList();
            }
            return;
        }
        const list = this.#matchingOptions;
        const typing = this.searchable;
        const move = (from: number, dir: 1 | -1) => {
            e.preventDefault();
            this.activeIndex = this.#findNextEnabledIndex(list, from, dir);
        };
        switch (e.key) {
            case "ArrowDown":
                return move(this.activeIndex, 1);
            case "ArrowUp":
                return move(this.activeIndex, -1);
            case "Home":
                return typing ? undefined : move(-1, 1);
            case "End":
                return typing ? undefined : move(list.length, -1);
            case "Enter":
                e.preventDefault();
                return this.#pickOption(list[this.activeIndex]);
            case " ":
                if (typing) return;
                e.preventDefault();
                this.#swallowSpace = true;
                return this.#pickOption(list[this.activeIndex]);
            case "Escape":
                e.preventDefault();
                e.stopPropagation();
                return this.#closeList(true);
            case "Tab":
                return this.#closeList(false);
        }
    };

    protected override updated(changed: Map<PropertyKey, unknown>) {
        super.updated(changed);
        if (changed.has("open")) {
            if (this.open) {
                const anchor = this.renderRoot.querySelector<HTMLElement>(".anchor");
                const panel = this.renderRoot.querySelector<HTMLElement>(".panel");
                // The panel is at least as wide as the trigger.
                if (panel && anchor) panel.style.minWidth = `calc(${anchor.offsetWidth}px - 2 * var(--k-border-width))`;
                this.renderRoot
                    .querySelector("k-popover")
                    ?.updateComplete.then(() => this.renderRoot.querySelector<KTextControl>(".search")?.focus());
            }
        }
        if (changed.has("activeIndex"))
            this.renderRoot.querySelector(".option.active")?.scrollIntoView({ block: "nearest" });
    }

    #renderOptions() {
        const list = this.#matchingOptions;
        if (!list.length) return html`<div class="none">${t(msg("selectNoResults"))}</div>`;
        return list.map(
            (option, i) => html`<div
                id=${getOptionId(i)}
                class="option ${i === this.activeIndex ? "active" : ""}"
                role="option"
                aria-selected=${this.selected.some((c) => c.value === option.value)}
                aria-disabled=${option.disabled}
                @click=${() => this.#pickOption(option)}
                @pointermove=${() => {
                    if (this.activeIndex !== i) this.activeIndex = i;
                }}
            >
                ${option.text}<k-icon name="check"></k-icon>
            </div>`,
        );
    }

    protected renderControl() {
        const shown = this.multiple
            ? this.selected.length
                ? t(msg("selectCount", { count: this.selected.length }))
                : undefined
            : this.selected[0]?.text;
        return html`<div class="anchor">
                <button
                    id=${CONTROL_ID}
                    class="control trigger"
                    part="trigger"
                    type="button"
                    role="combobox"
                    aria-haspopup="listbox"
                    aria-expanded=${this.open}
                    aria-controls=${LIST_ID}
                    aria-activedescendant=${ifDefined(this.open && !this.searchable && this.activeIndex >= 0 ? getOptionId(this.activeIndex) : undefined)}
                    ?disabled=${this.disabled}
                    @click=${this.#toggleList}
                    @keyup=${(e: KeyboardEvent) => {
                        if (e.key === " " && this.#swallowSpace) e.preventDefault();
                        this.#swallowSpace = false;
                    }}
                >
                    <span class="value ${shown ? "" : "empty"}">${shown ?? (this.placeholder || t(msg("selectPlaceholder")))}</span>
                    ${this.renderStatus()}<k-icon name="chevron-down"></k-icon>
                </button>
                <k-popover anchor=".anchor" ?open=${this.open} overflow="cover">
                    <k-frame class="panel" flex="column" border="control">
                        ${
                            this.searchable
                                ? html`<k-text-control
                                      class="search"
                                      placeholder=${t(msg("selectSearch"))}
                                      .value=${this.query}
                                      @input=${(e: Event) => {
                                          e.stopPropagation();
                                          this.#applyQuery((e.target as KTextControl).value);
                                      }}
                                      @change=${(e: Event) => e.stopPropagation()}
                                  ></k-text-control>`
                                : nothing
                        }
                        <div
                            id=${LIST_ID}
                            role="listbox"
                            part="list"
                            class="list"
                            aria-multiselectable=${this.multiple}
                            @mousedown=${(e: Event) => {
                                // Pressing an option must not move focus off the trigger or the search box.
                                e.preventDefault();
                            }}
                        >
                            ${this.#renderOptions()}
                        </div>
                    </k-frame>
                </k-popover>
            </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-select-control": KSelectControl;
    }
}
