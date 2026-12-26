import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Color } from "../../core/colors.ts";
import { ForwardAttributes } from "../../core/form/forward.ts";
import { LanguageController } from "../../core/i18n/controller.ts";
import { msg, t } from "../../core/i18n/index.ts";
import { K_ICON } from "../icon/icon.tag.ts";
import { ICON_SIZES, type IconSize } from "../icon/icon.ts";
import "../icon/icon.ts";
import { styles } from "./spinner.styles.ts";
import { K_SPINNER } from "./spinner.tag.ts";

export const SPINNER_SIZES = ICON_SIZES;
export type SpinnerSize = IconSize;

/** A spinning indicator that work is in progress. It is announced as "Loading". */
@customElement(K_SPINNER)
export class KSpinner extends KallistoElement {
    static override styles = styles;

    @property({ reflect: true, emptyMeansOmitted: true }) accessor size: SpinnerSize = "m";
    /** Defaults to the color of the surrounding text. */
    @property({ reflect: true, emptyMeansOmitted: true }) accessor color: Color | null = null;

    constructor() {
        super();
        new LanguageController(this);
        new ForwardAttributes(this, { target: () => this.renderRoot.querySelector(K_ICON), names: ["size"] });
    }

    protected override render() {
        return html`<span part="spinner" role="status" aria-label=${t(msg("spinnerLabel"))}
            ><k-icon name="loader-circle"></k-icon
        ></span>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_SPINNER]: KSpinner;
    }
}
