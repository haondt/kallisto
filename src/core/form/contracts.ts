import { KallistoFormControl } from "./control.ts";
import type { LanguageLocalizedProblem } from "./validity.ts";

// What a control has to look like to the things that read it, one interface per reader, so a missing member is a compile-time
// error and `implements` says why each member exists.

/**
 * What the browser's form machinery needs from an element. It also reads `static formAssociated = true`, which an
 * interface can't express (checked at the bottom of this file).
 */
export interface FormAssociated {
    /** The form owner. */
    readonly form: HTMLFormElement | null;
    /** The name the browser submits the control's value under. */
    name: string;
    /** Read by the browser; a disabled control isn't submitted. */
    disabled: boolean;
    /** Called by the browser when the form resets. */
    formResetCallback(): void;
    /** Called by the browser when a `<fieldset disabled>` around the control changes. */
    formDisabledCallback(disabled: boolean): void;
}

/** What `k-field` and `bindAriaToContext` read from a control. */
export interface ReportsProblems {
    /** Everything wrong with the value, most important first. */
    readonly problems: readonly LanguageLocalizedProblem[];
    /** The problems the control is showing, or has told its field to show. */
    readonly reportedProblems: readonly LanguageLocalizedProblem[];
}

/**
 * What htmx 4 reads from a custom element named in `hx-include`, or one that makes a request itself.
 * - htmx will look for name and value properties directly on custom elements (i.e. k-* elements) without searching its
 *   descendants.
 * - htmx will skip the element if it is `disabled`.
 */
export interface Htmx4FormElement {
    /** The name the value is sent under. */
    name: string | null;
    /** What is sent; an array sends one entry for each item. */
    value: string | string[] | null;
    /** Called before the request when htmx validates, such as with `hx-validate="true"`. The request is skipped if it returns false. */
    reportValidity?(): boolean;
}

/** A control htmx 4 sends only while it is `checked`. */
export interface Htmx4Checkable extends Htmx4FormElement {
    checked: boolean;
}

/** A control htmx 4 sends the `files` of, one entry each. */
export interface Htmx4FileControl extends Pick<Htmx4FormElement, "reportValidity"> {
    name: string | null;
    readonly type: "file";
    readonly files: Iterable<File>;
}

/** An interface describes instances, so the class's own switch for form participation is checked here. */
export const formAssociatedSwitch = KallistoFormControl satisfies { readonly formAssociated: true };
