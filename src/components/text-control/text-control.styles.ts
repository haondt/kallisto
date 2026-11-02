import { css } from "lit";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            input {
                width: 100%;
                font: inherit;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
            }
        }
    `,
];
