import { html, nothing } from "lit";
import { customElement } from "lit/decorators.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { property } from "../../core/base/property.ts";
import type { Htmx4FormElement } from "../../core/form/contracts.ts";
import { KallistoFormControl } from "../../core/form/control.ts";
import { EditCommitListener } from "../../core/form/edit-commit-listener.ts";
import { forwardTextHints } from "../../core/form/forward.ts";
import { provideValidation } from "../../core/form/validation-context.ts";
import { missingProblem, type Problem, problem } from "../../core/form/validity.ts";
import { msg } from "../../core/i18n/index.ts";
import { getLogger } from "../../core/log.ts";
import {
    formatQuantity,
    HINT_MESSAGE_KEYS,
    parseQuantity,
    parseUnit,
    QUANTITY_TYPES,
    type QuantityType,
    readQuantity,
    type Unit,
} from "../../core/quantity.ts";
import { CONTROL_STATUS_SLOTS } from "../../core/status.ts";
import "../text-control/text-control.ts";
import type { KTextControl } from "../text-control/text-control.ts";
import { styles } from "./number-control.styles.ts";

const logger = getLogger("k-number-control");

/**
 * A number, or a quantity in units, typed as text: `12G`, `1d2h3m4s`, `2 lb`. It takes part in its form (see
 * `KallistoFormControl`) and submits the number in the type's base unit. When the user finishes, the text is
 * normalized: spacing, the unit's spelling and rounding.
 *
 * @fires input - on every edit
 * @fires change - when the user finishes, after the text is normalized
 * @csspart input - the text input
 * @csspart suffix - the resolved unit
 */
@customElement("k-number-control")
export class KNumberControl extends KallistoFormControl implements Htmx4FormElement {
    static override styles = styles;
    static override readonly defaultAttributes = ["value"];

    /** The text shown. The `value` attribute is the starting text, and what reset restores. */
    @property() accessor value = "";
    @property() accessor placeholder = "";
    @property({ reflect: true }) accessor type: QuantityType = "number";
    /** The lowest value, written as a value of the type. */
    @property() accessor min = "";
    /** The highest value, written as a value of the type. */
    @property() accessor max = "";
    /** Decimal places to round to, in the unit shown. */
    @property({ type: Number }) accessor decimals: number | undefined;
    /** Significant digits to round to, in the unit shown. */
    @property({ type: Number }) accessor significant: number | undefined;
    /** Reads and writes scientific notation. */
    @property({ type: Boolean }) accessor scientific = false;
    /** A unit the number is always in. It shows after the number, and the text holds only the number. */
    @property() accessor unit = "";

    get #type(): QuantityType {
        return Object.values(QUANTITY_TYPES).includes(this.type) ? this.type : "number";
    }

    get #options() {
        return {
            resolvedUnit: this.#resolvedUnit,
            scientific: this.scientific,
            decimals: this.decimals,
            significant: this.significant,
        };
    }

    // Resolve the `Unit` to be used for the input, based on the `unit` property and some other type-specific defaulting behavior.
    get #resolvedUnit(): Unit | null {
        const unit = this.unit.trim();
        if (!unit) return null;
        const resolved = parseUnit(this.#type, unit);
        if (!resolved) logger.warnOnce(`"${unit}" is not a unit of ${this.#type}`);
        return resolved;
    }

    get #label() {
        return this.#resolvedUnit?.symbol ?? "";
    }

    get #quantity() {
        return readQuantity(this.value, this.#type, this.#options);
    }

    /** The number in the type's base unit, or NaN if there is none. */
    get valueAsNumber() {
        return this.#quantity?.base ?? Number.NaN;
    }

    constructor() {
        super();
        provideValidation(this);
        forwardTextHints(this, () => this.anchorElement);
    }

    protected get anchorElement() {
        return this.renderRoot.querySelector<HTMLElement>("k-text-control");
    }

    protected get formValue() {
        const q = this.#quantity;
        return q ? String(q.base) : "";
    }

    #parseLimit(text: string) {
        return parseQuantity(text, this.#type, this.#options)?.base ?? null;
    }

    #formatLimit(text: string) {
        const q = readQuantity(text, this.#type, this.#options);
        if (!q) return text;
        const shown = formatQuantity(q, this.#type, this.#options);
        return this.#label ? `${shown}${this.#type === "percent" ? "" : " "}${this.#label}` : shown;
    }

    protected check(): Problem[] {
        if (!this.value.trim()) return this.required ? [missingProblem("valueMissing")] : [];
        const q = this.#quantity;
        if (!q) return [problem("badInput", msg(HINT_MESSAGE_KEYS[this.#type]))];
        const found: Problem[] = [];
        const lowest = this.#parseLimit(this.min);
        if (lowest !== null && q.base < lowest) {
            found.push(problem("rangeUnderflow", msg("rangeUnderflow", { limit: this.#formatLimit(this.min) })));
        }
        const highest = this.#parseLimit(this.max);
        if (highest !== null && q.base > highest) {
            found.push(problem("rangeOverflow", msg("rangeOverflow", { limit: this.#formatLimit(this.max) })));
        }
        return found;
    }

    // iOS's decimal keypad has no minus key, and no letters for units.
    get #inputmode() {
        const type = this.#type;
        const pure = type === "number" || type === "percent";
        if (this.scientific || !(pure || this.#resolvedUnit)) return "text";
        const lowest = this.#parseLimit(this.min);
        if (pure && !(lowest !== null && lowest >= 0)) return "text";
        return this.decimals === 0 ? "numeric" : "decimal";
    }

    #normalize() {
        const q = this.#quantity;
        if (q) this.value = formatQuantity(q, this.#type, this.#options);
    }

    protected resetValue() {
        this.value = this.getAttribute("value") ?? "";
        this.#normalize();
    }

    protected override willUpdate(changed: Map<PropertyKey, unknown>) {
        super.willUpdate(changed);
        if (!this.hasUpdated) this.#normalize();
    }

    protected override updated(changed: Map<PropertyKey, unknown>) {
        super.updated(changed);
        const suffix = this.renderRoot.querySelector<HTMLElement>(".suffix");
        this.renderRoot
            .querySelector<HTMLElement>(".wrap")
            ?.style.setProperty(
                "--_suffix-width",
                suffix ? `calc(${suffix.offsetWidth}px + var(--k-line-spacing))` : "0px",
            );
    }

    #takeValueFromTextControl = (e: Event) => {
        this.value = (e.target as KTextControl).value;
    };

    #editCommitListener = new EditCommitListener(this, {
        value: () => this.value,
        normalizeText: () => this.#normalize(),
        reportChange: () => this.emitChange(),
    });

    #commitEdit = (e: Event) => {
        e.stopPropagation();
        this.#editCommitListener.commit();
    };

    // The status is shown by the text control inside.
    protected override get statusTarget() {
        return this.renderRoot.querySelector("k-text-control");
    }

    protected renderControl() {
        const label = this.#label;
        return html`<div class="wrap">
            <k-text-control
                exportparts="input"
                autocomplete="off"
                .value=${this.value}
                placeholder=${this.placeholder}
                inputmode=${this.#inputmode}
                ?disabled=${this.disabled}
                status=${this.status}
                status:color=${ifDefined(this.statusColor ?? undefined)}
                status:message=${this.statusMessage}
                @input=${this.#takeValueFromTextControl}
                @change=${this.#commitEdit}
            >${this.renderStatusSlots(CONTROL_STATUS_SLOTS.status, CONTROL_STATUS_SLOTS.statusMessage)}</k-text-control>
            ${label ? html`<span class="suffix" part="suffix">${label}</span>` : nothing}
        </div>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "k-number-control": KNumberControl;
    }
}
