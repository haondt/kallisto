import { html } from "lit";
import { customElement } from "lit/decorators.js";
import { KallistoElement } from "../../core/base/element.ts";
import { property } from "../../core/base/property.ts";
import type { Device } from "../../core/responsive/devices.ts";
import { styles } from "./device.styles.ts";
import { K_DEVICE } from "./device.tag.ts";

/**
 * Sets the device that the components inside it act as, for where there is no component to put `device:inherited` on.
 * It has no box of its own.
 *
 * @slot - the content
 */
@customElement(K_DEVICE)
export class KDevice extends KallistoElement {
    static override styles = styles;

    /** The device the components inside act as. `auto` follows the viewport, and unset follows what is set around the element. */
    @property({ reflect: true, emptyMeansOmitted: true })
    set value(device: Device | null) {
        this.deviceScope.device = device;
    }
    get value() {
        return this.deviceScope.device;
    }

    protected override render() {
        return html`<slot></slot>`;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        [K_DEVICE]: KDevice;
    }
}
