import { css } from "lit";
import { KallistoElement } from "../../core/base/element.ts";
import { INHERIT_TYPOGRAPHY } from "../../core/base/styles.ts";

export const styles = [
    KallistoElement.styles,
    css`
        @layer k-component {
            :host {
                ${INHERIT_TYPOGRAPHY}
                display: contents;
            }
        }
    `,
];
