import { css, unsafeCSS } from "lit";
import { formStyles } from "../../core/form/styles.ts";
import { STATUS_CLASS } from "../../core/status.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            :host {
                --_file-preview-inset: var(--k-file-control-preview-inset);
            }
            .picker {
                position: relative;
                display: flex;
                align-items: center;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                &:has(> .preview) {
                    padding-left: calc(var(--_file-preview-inset) - var(--k-border-width));
                }
            }
            .preview {
                --_preview-size: calc(var(--k-control-height) - 2 * var(--_file-preview-inset));
                height: var(--_preview-size);
                aspect-ratio: 1;
                object-fit: cover;
                margin-right: var(--k-control-padding-x);
                border-radius: calc(var(--k-border-radius) - var(--_file-preview-inset));
            }
            .name {
                /* Leaves the end of the name clear of the overlaid status, without the status widening the control */
                padding-inline-end: var(--_status-width, 0px);
                margin-inline-end: calc(-1 * var(--_status-width, 0px));
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .name.empty {
                color: var(--k-color-text-weak);
            }
            /* Above the input that covers the picker, so its tooltip can show. */
            .${unsafeCSS(STATUS_CLASS)} {
                z-index: 1;
            }
            input {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                opacity: 0;
                cursor: pointer;
            }
            :host([disabled]) input {
                cursor: default;
            }
        }
    `,
];
