import { css } from "lit";
import { formStyles } from "../../core/form/styles.ts";

export const styles = [
    formStyles,
    css`
        @layer k-component {
            :host {
                --file-preview-inset: var(--k-file-control-preview-inset);
            }
            .picker {
                position: relative;
                display: flex;
                align-items: center;
                height: var(--k-control-height);
                padding: 0 var(--k-control-padding-x);
                &:has(> .preview) {
                    padding-left: calc(var(--file-preview-inset) - var(--k-border-width));
                }
            }
            .preview {
                --preview-size: calc(var(--k-control-height) - 2 * var(--file-preview-inset));
                height: var(--preview-size);
                aspect-ratio: 1;
                object-fit: cover;
                margin-right: var(--k-control-padding-x);
                border-radius: calc(var(--k-border-radius) - var(--file-preview-inset));
            }
            .name {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .name.empty {
                color: var(--k-color-text-weak);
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
